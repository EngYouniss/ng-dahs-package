// schema/widget/chart-widget.ts

import { BaseWidgetConfig } from './base-widget';
import { FormatConfig } from '../format';

export interface ChartWidgetConfig extends BaseWidgetConfig {
  kind: 'chart';

  chartType: ChartType;

  /**
   * ربط حقول البيانات بمحاور الرسم.
   * هذا هو الجسر بين البيانات وشكل الرسم.
   */
  mapping: ChartMapping;

  /** خيارات عالية المستوى */
  options?: ChartOptions;

  /** تنسيقات القيم */
  formatters?: ChartFormatters;

  /**
   * Multi-series: إذا أردت عرض أكثر من سلسلة بيانات.
   * كل series يرث من الـ mapping الأساسي ويمكنه تغيير بعض الإعدادات.
   */
  series?: SeriesOverride[];

  /**
   * Escape hatch — تمرير ECharts options مباشرة.
   * يتم دمجها (merge) مع الـ option المولّد تلقائيًا.
   */
  echartsOverrides?: Record<string, unknown>;
}

export type ChartType =
  | 'line'
  | 'bar'
  | 'pie'
  | 'scatter'
  | 'area'
  | 'radar'
  | 'gauge'
  | 'heatmap'
  | 'funnel'
  | 'donut';

export interface ChartMapping {
  /** حقل المحور الأفقي */
  x?: string;

  /** حقل (أو حقول) المحور العمودي */
  y?: string | string[];

  /** حقل التقسيم إلى series */
  series?: string;

  /** حقل القيمة (خصوصًا لـ pie / gauge) */
  value?: string;

  /** حقل الفئة (pie / funnel) */
  category?: string;

  /** حقل الحجم (scatter / bubble) */
  size?: string;

  /** حقل اللون (heatmap) */
  color?: string;

  /** حقل التسمية */
  label?: string;
}

export interface ChartOptions {
  stacked?: boolean;
  smooth?: boolean;
  showLegend?: boolean;
  legendPosition?: 'top' | 'bottom' | 'left' | 'right';
  showTooltip?: boolean;
  showDataZoom?: boolean;
  showLabel?: boolean;
  horizontal?: boolean;     // لقلب bar chart
  areaOpacity?: number;     // لـ area chart
  innerRadius?: string;     // لـ donut chart (مثل "40%")
  startAngle?: number;      // لـ pie/gauge
  animation?: boolean;
  animationDuration?: number;
}

export interface ChartFormatters {
  xAxis?: FormatConfig;
  yAxis?: FormatConfig;
  value?: FormatConfig;
  tooltip?: FormatConfig;
  label?: FormatConfig;
}

export interface SeriesOverride {
  /** حقل القيمة لهذه السلسلة */
  field: string;
  /** اسم يُعرض في الـ legend */
  name?: string;
  /** نوع الرسم (إذا مختلف عن الأساسي) */
  chartType?: ChartType;
  /** لون مخصص */
  color?: string;
  /** يظهر على المحور الثاني */
  yAxisIndex?: number;
}
