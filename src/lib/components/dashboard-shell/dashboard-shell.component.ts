// components/dashboard-shell/dashboard-shell.component.ts

import {
  Component, Input, OnInit, OnDestroy, OnChanges,
  SimpleChanges, ElementRef, ViewChild, inject,
  AfterViewInit, computed
} from '@angular/core';
import { DashboardConfig } from '../../schema';
import { DashboardEngine } from '../../core/engine/dashboard-engine.service';
import { DashboardStateService } from '../../core/state/dashboard-state.service';
import { GridLayoutService } from '../../layout/grid-layout.service';
import { WidgetHostComponent } from '../widget-host/widget-host.component';
import { LoadingSkeletonComponent } from '../shared/loading-skeleton/loading-skeleton.component';
import { ErrorCardComponent } from '../shared/error-card/error-card.component';

@Component({
  selector: 'dash-dashboard-shell',
  standalone: true,
  imports: [
    WidgetHostComponent,
    LoadingSkeletonComponent,
    ErrorCardComponent,
  ],
  template: `
    @switch (dashboardState.phase()) {
      @case ('error') {
        <div class="dash-shell-error">
          <dash-error-card
            [message]="dashboardState.error() ?? 'خطأ في تحميل الداشبورد'"
            (retry)="reload()"
          />
        </div>
      }
      @case ('validating') {
        <div class="dash-shell-loading">
          <dash-loading-skeleton message="جاري التحقق من الإعدادات..." />
        </div>
      }
      @case ('initializing') {
        <div class="dash-shell-loading">
          <dash-loading-skeleton message="جاري التهيئة..." />
        </div>
      }
      @default {
        <!-- العنوان -->
        @if (config?.title) {
          <div class="dash-shell-header">
            <h1 class="dash-shell-title">{{ config.title }}</h1>
            @if (config.description) {
              <p class="dash-shell-desc">{{ config.description }}</p>
            }
          </div>
        }

        <!-- الشبكة -->
        <div
          #gridContainer
          class="dash-shell-grid"
          [style.display]="gridLayout.gridStyle().display"
          [style.gridTemplateColumns]="gridLayout.gridStyle().gridTemplateColumns"
          [style.gridAutoRows]="gridLayout.gridStyle().gridAutoRows"
          [style.gap]="gridLayout.gridStyle().gap"
          [style.padding]="gridLayout.gridStyle().padding"
          [style.direction]="config?.settings?.direction ?? 'ltr'"
        >
          @for (widget of config?.widgets ?? []; track widget.id) {
            <dash-widget-host [config]="widget" />
          }
        </div>
      }
    }
  `,
  styles: [`
    :host {
      display: block;
      min-height: 100%;
      background: var(--dash-background, #F0F2F5);
      font-family: var(--dash-font-family, sans-serif);
      font-size: var(--dash-font-size, 14px);
    }
    .dash-shell-header {
      padding: 24px 24px 8px;
    }
    .dash-shell-title {
      margin: 0;
      font-size: 24px;
      font-weight: 700;
      color: var(--dash-text-primary, #1f1f1f);
    }
    .dash-shell-desc {
      margin: 4px 0 0;
      font-size: 14px;
      color: var(--dash-text-secondary, #8c8c8c);
    }
    .dash-shell-grid {
      width: 100%;
    }
    .dash-shell-loading, .dash-shell-error {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 400px;
      padding: 48px;
    }
  `],
})
export class DashboardShellComponent implements OnInit, OnDestroy, OnChanges, AfterViewInit {
  @Input() config!: DashboardConfig;

  @ViewChild('gridContainer') gridContainer?: ElementRef<HTMLElement>;

  engine = inject(DashboardEngine);
  dashboardState = inject(DashboardStateService);
  gridLayout = inject(GridLayoutService);

  private resizeObserver?: ResizeObserver;

  ngOnInit(): void {
    if (this.config) {
      this.initDashboard();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['config'] && !changes['config'].firstChange) {
      this.engine.destroy();
      this.initDashboard();
    }
  }

  ngAfterViewInit(): void {
    this.setupResizeObserver();
  }

  ngOnDestroy(): void {
    this.resizeObserver?.disconnect();
    this.engine.destroy();
  }

  reload(): void {
    this.engine.destroy();
    this.initDashboard();
  }

  private initDashboard(): void {
    if (!this.config) return;

    // تهيئة Grid Layout
    this.gridLayout.init(this.config.layout);

    // تشغيل المحرك
    this.engine.init(this.config);
  }

  private setupResizeObserver(): void {
    if (!this.gridContainer?.nativeElement) return;

    this.resizeObserver = new ResizeObserver(entries => {
      for (const entry of entries) {
        this.gridLayout.updateContainerWidth(entry.contentRect.width);
      }
    });

    this.resizeObserver.observe(this.gridContainer.nativeElement);
  }
}
