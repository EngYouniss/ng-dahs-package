// schema/widget/kpi-widget.ts

import { BaseWidgetConfig } from './base-widget';
import { FormatConfig } from '../format';

export interface KpiWidgetConfig extends BaseWidgetConfig {
  kind: 'kpi';

  /** حقل القيمة الرئيسية */
  valueField: string;

  /** حقل المقارنة (للتغيير عن الفترة السابقة مثلاً) */
  compareField?: string;

  /** صيغة القيمة */
  format?: FormatConfig;

  /** أيقونة اختيارية */
  icon?: string;

  /** لون القيمة */
  valueColor?: string;

  /** لون ديناميكي بناءً على قواعد */
  colorRules?: KpiColorRule[];

  /** prefix/suffix */
  prefix?: string;
  suffix?: string;

  /** عرض sparkline صغير */
  sparkline?: {
    enabled: boolean;
    field: string;
    chartType?: 'line' | 'bar';
  };
}

export interface KpiColorRule {
  operator: 'gt' | 'lt' | 'gte' | 'lte' | 'eq';
  value: number;
  color: string;
}
