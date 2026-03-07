// components/renderers/chart-renderer/chart-renderer.component.ts

import {
  Component, Input, ElementRef, OnChanges, OnDestroy,
  SimpleChanges, AfterViewInit, ViewChild, inject
} from '@angular/core';
import { ChartWidgetConfig } from '../../../schema/widget/chart-widget';
import { ThemeConfig } from '../../../schema/theme';
import { ChartAdapterRegistry } from '../../../core/registry/chart-adapter-registry.service';
import { EChartsFactory, EChartsInstance } from '../../../adapters/echarts/echarts-factory.service';
import { ThemeEngine } from '../../../theming/theme-engine.service';
import { deepMerge } from '../../../utils/deep-merge';

@Component({
  selector: 'dash-chart-renderer',
  standalone: true,
  template: `<div #chartContainer class="dash-chart-container"></div>`,
  styles: [`
    :host { display: block; width: 100%; height: 100%; }
    .dash-chart-container { width: 100%; height: 100%; min-height: 200px; }
  `],
})
export class ChartRendererComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input() config!: ChartWidgetConfig;
  @Input() data: Record<string, unknown>[] = [];
  @Input() onChartEvent?: (eventName: string, params: any) => void;

  @ViewChild('chartContainer', { static: true }) containerRef!: ElementRef<HTMLElement>;

  private adapterRegistry = inject(ChartAdapterRegistry);
  private echartsFactory = inject(EChartsFactory);
  private themeEngine = inject(ThemeEngine);

  private chartInstance?: EChartsInstance;
  private resizeObserver?: ResizeObserver;

  ngAfterViewInit(): void {
    this.initChart();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if ((changes['data'] || changes['config']) && this.chartInstance) {
      this.updateChart();
    }
  }

  ngOnDestroy(): void {
    this.resizeObserver?.disconnect();
    if (this.chartInstance) {
      this.echartsFactory.dispose(this.config.id);
    }
  }

  private initChart(): void {
    const themeName = this.themeEngine.getEChartsThemeName();

    this.chartInstance = this.echartsFactory.create(
      this.containerRef.nativeElement,
      this.config.id,
      themeName
    );

    // مراقبة تغيّر الحجم
    this.resizeObserver = new ResizeObserver(() => {
      this.chartInstance?.resize();
    });
    this.resizeObserver.observe(this.containerRef.nativeElement);

    // ربط الأحداث
    this.bindEvents();

    // الرسم الأولي
    this.updateChart();
  }

  private updateChart(): void {
    if (!this.chartInstance || !this.config) return;

    const adapter = this.adapterRegistry.resolve(this.config.chartType);
    if (!adapter) {
      console.warn(`No chart adapter registered for type: "${this.config.chartType}"`);
      return;
    }

    let option = adapter.buildOption(this.config, this.data, this.themeEngine.config());

    // دمج echartsOverrides إذا موجودة
    if (this.config.echartsOverrides) {
      option = deepMerge(option, this.config.echartsOverrides);
    }

    this.chartInstance.setOption(option, true);
  }

  private bindEvents(): void {
    if (!this.chartInstance || !this.onChartEvent) return;

    const events = ['click', 'dblclick', 'legendselectchanged', 'datazoom', 'brush'];
    for (const evt of events) {
      this.chartInstance.onEvent(evt, (params) => {
        this.onChartEvent!(evt, params);
      });
    }
  }
}
