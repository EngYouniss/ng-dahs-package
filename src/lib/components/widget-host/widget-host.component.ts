// components/widget-host/widget-host.component.ts

import {
  Component, Input, inject, computed, signal,
  OnInit, OnDestroy, OnChanges, SimpleChanges
} from '@angular/core';
import { Subscription } from 'rxjs';
import { WidgetConfig } from '../../schema/widget';
import { ChartWidgetConfig } from '../../schema/widget/chart-widget';
import { KpiWidgetConfig } from '../../schema/widget/kpi-widget';
import { TableWidgetConfig } from '../../schema/widget/table-widget';
import { TextWidgetConfig } from '../../schema/widget/text-widget';
import { FilterWidgetConfig } from '../../schema/widget/filter-widget';
import { DataSourceEngine, DataSourceState } from '../../data/data-source-engine.service';
import { DashboardEngine } from '../../core/engine/dashboard-engine.service';
import { VariableStore } from '../../core/state/variable-store.service';
import { GridLayoutService } from '../../layout/grid-layout.service';
import { evaluateExpression } from '../../utils/expression-evaluator';
import { safeAccess } from '../../utils/safe-access';
import { WidgetInteraction } from '../../schema/interaction';

import { LoadingSkeletonComponent } from '../shared/loading-skeleton/loading-skeleton.component';
import { ErrorCardComponent } from '../shared/error-card/error-card.component';
import { EmptyStateComponent } from '../shared/empty-state/empty-state.component';
import { ChartRendererComponent } from '../renderers/chart-renderer/chart-renderer.component';
import { KpiRendererComponent } from '../renderers/kpi-renderer/kpi-renderer.component';
import { TableRendererComponent } from '../renderers/table-renderer/table-renderer.component';
import { TextRendererComponent } from '../renderers/text-renderer/text-renderer.component';
import { FilterRendererComponent } from '../renderers/filter-renderer/filter-renderer.component';

@Component({
  selector: 'dash-widget-host',
  standalone: true,
  imports: [
    LoadingSkeletonComponent,
    ErrorCardComponent,
    EmptyStateComponent,
    ChartRendererComponent,
    KpiRendererComponent,
    TableRendererComponent,
    TextRendererComponent,
    FilterRendererComponent,
  ],
  template: `
    @if (isVisible()) {
      <div
        class="dash-widget-card"
        [style.gridColumn]="cellStyle().gridColumn"
        [style.gridRow]="cellStyle().gridRow"
        [style.backgroundColor]="config.styles?.backgroundColor ?? 'var(--dash-surface)'"
        [style.borderColor]="config.styles?.borderColor ?? 'var(--dash-border)'"
        [style.borderRadius.px]="config.styles?.borderRadius ?? 8"
        [style.padding.px]="config.styles?.padding ?? 16"
        [style.overflow]="config.styles?.overflow ?? 'hidden'"
        [class]="config.styles?.customClass ?? ''"
      >
        <!-- Header -->
        @if (config.styles?.headerVisible !== false && (config.title || config.subtitle)) {
          <div class="dash-widget-header">
            @if (config.title) {
              <h3 class="dash-widget-title">{{ config.title }}</h3>
            }
            @if (config.subtitle) {
              <p class="dash-widget-subtitle">{{ config.subtitle }}</p>
            }
          </div>
        }

        <!-- Body -->
        <div class="dash-widget-body" [style.height]="config.styles?.height ?? 'auto'">
          @switch (dsState().status) {
            @case ('loading') {
              <dash-loading-skeleton />
            }
            @case ('error') {
              <dash-error-card
                [message]="dsState().error ?? 'خطأ غير معروف'"
                (retry)="onRetry()"
              />
            }
            @case ('success') {
              @if (dsState().data.length === 0 && config.kind !== 'text' && config.kind !== 'filter') {
                <dash-empty-state />
              } @else {
                @switch (config.kind) {
                  @case ('chart') {
                    <dash-chart-renderer
                      [config]="asChart(config)"
                      [data]="dsState().data"
                      [onChartEvent]="chartEventHandler"
                    />
                  }
                  @case ('kpi') {
                    <dash-kpi-renderer
                      [config]="asKpi(config)"
                      [data]="dsState().data"
                    />
                  }
                  @case ('table') {
                    <dash-table-renderer
                      [config]="asTable(config)"
                      [data]="dsState().data"
                      [pagination]="dsState().pagination"
                      (sortChange)="onTableSort($event)"
                      (pageChange)="onTablePage($event)"
                    />
                  }
                  @case ('text') {
                    <dash-text-renderer [config]="asText(config)" />
                  }
                  @case ('filter') {
                    <dash-filter-renderer [config]="asFilter(config)" />
                  }
                }
              }
            }
            @default {
              <!-- idle — لا يوجد data source أو لم يُحمَّل بعد -->
              @switch (config.kind) {
                @case ('text') {
                  <dash-text-renderer [config]="asText(config)" />
                }
                @case ('filter') {
                  <dash-filter-renderer [config]="asFilter(config)" />
                }
                @default {
                  <dash-empty-state message="في انتظار البيانات..." />
                }
              }
            }
          }
        </div>
      </div>
    }
  `,
  styles: [`
    .dash-widget-card {
      background: var(--dash-surface, #fff);
      border: 1px solid var(--dash-border, #e8e8e8);
      border-radius: var(--dash-card-radius, 8px);
      box-shadow: var(--dash-card-shadow, 0 1px 3px rgba(0,0,0,0.08));
      display: flex;
      flex-direction: column;
      overflow: hidden;
      transition: box-shadow 0.2s ease;
    }
    .dash-widget-card:hover {
      box-shadow: 0 2px 8px rgba(0,0,0,0.12);
    }
    .dash-widget-header {
      padding: 12px 16px 4px;
      flex-shrink: 0;
    }
    .dash-widget-title {
      margin: 0;
      font-size: var(--dash-title-size, 15px);
      font-weight: 600;
      color: var(--dash-text-primary, #1f1f1f);
      line-height: 1.3;
    }
    .dash-widget-subtitle {
      margin: 2px 0 0;
      font-size: 12px;
      color: var(--dash-text-secondary, #8c8c8c);
    }
    .dash-widget-body {
      flex: 1;
      min-height: 0;
      position: relative;
    }
  `],
})
export class WidgetHostComponent implements OnInit, OnDestroy, OnChanges {
  @Input() config!: WidgetConfig;

  private engine = inject(DashboardEngine);
  private dataSourceEngine = inject(DataSourceEngine);
  private variableStore = inject(VariableStore);
  private gridLayout = inject(GridLayoutService);

  private dsSub?: Subscription;

  /** حالة مصدر البيانات */
  dsState = signal<DataSourceState>({ status: 'idle', data: [] });

  /** حساب موضع الويجت في الشبكة */
  cellStyle = computed(() => this.gridLayout.computeCellStyle(this.config.position));

  /** هل الويجت مرئي */
  isVisible = computed(() => {
    if (this.config.visible === false) return false;
    if (this.config.visibleWhen) {
      const context = this.variableStore.values() as Record<string, unknown>;
      return evaluateExpression(this.config.visibleWhen, context);
    }
    return true;
  });

  /** handler لأحداث الرسم البياني — مرتبط بالـ interactions */
  chartEventHandler = (eventName: string, params: any) => {
    this.handleInteractionTrigger(eventName as any, params);
  };

  ngOnInit(): void {
    this.subscribeToDataSource();
    this.fireInitInteractions();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['config'] && !changes['config'].firstChange) {
      this.dsSub?.unsubscribe();
      this.subscribeToDataSource();
    }
  }

  ngOnDestroy(): void {
    this.dsSub?.unsubscribe();
  }

  onRetry(): void {
    if (this.config.dataSource) {
      this.engine.refreshDataSource(this.config.dataSource);
    }
  }

  onTableSort(event: { field: string; direction: 'asc' | 'desc' }): void {
    const tableConfig = this.config as TableWidgetConfig;
    if (tableConfig.serverSidePaging) {
      // تحديث variable الترتيب إذا موجود
      this.variableStore.set('tableSort', `${event.field} ${event.direction}`);
      if (this.config.dataSource) {
        this.engine.refreshDataSource(this.config.dataSource);
      }
    }
  }

  onTablePage(page: number): void {
    const tableConfig = this.config as TableWidgetConfig;
    if (tableConfig.serverSidePaging) {
      this.variableStore.set('tablePage', page);
      if (this.config.dataSource) {
        this.engine.refreshDataSource(this.config.dataSource);
      }
    }
  }

  // ─── Type-casting helpers ───
  asChart(c: WidgetConfig): ChartWidgetConfig { return c as ChartWidgetConfig; }
  asKpi(c: WidgetConfig): KpiWidgetConfig { return c as KpiWidgetConfig; }
  asTable(c: WidgetConfig): TableWidgetConfig { return c as TableWidgetConfig; }
  asText(c: WidgetConfig): TextWidgetConfig { return c as TextWidgetConfig; }
  asFilter(c: WidgetConfig): FilterWidgetConfig { return c as FilterWidgetConfig; }

  // ─── Private ───

  private subscribeToDataSource(): void {
    const dsName = this.config.dataSource;

    // الويجتس بدون data source (text, filter بدون dynamicOptions)
    if (!dsName) {
      this.dsState.set({ status: 'success', data: [] });
      return;
    }

    this.dsSub = this.dataSourceEngine.getState$(dsName).subscribe(state => {
      this.dsState.set(state);

      // تشغيل interaction عند اكتمال التحميل
      if (state.status === 'success') {
        this.handleInteractionTrigger('dataLoaded', { data: state.data });
      }
    });
  }

  private fireInitInteractions(): void {
    this.handleInteractionTrigger('init', {});
  }

  private handleInteractionTrigger(
    triggerName: string,
    eventData: Record<string, unknown>
  ): void {
    const interactions = this.config.interactions;
    if (!interactions?.length) return;

    for (const interaction of interactions) {
      if (interaction.trigger === triggerName) {
        this.engine.executeInteraction(this.config.id, interaction, eventData);
      }
    }
  }
}
