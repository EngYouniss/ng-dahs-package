// schema/widget/index.ts (barrel)

export * from './base-widget';
export * from './chart-widget';
export * from './kpi-widget';
export * from './table-widget';
export * from './text-widget';
export * from './filter-widget';

import { ChartWidgetConfig } from './chart-widget';
import { KpiWidgetConfig } from './kpi-widget';
import { TableWidgetConfig } from './table-widget';
import { TextWidgetConfig } from './text-widget';
import { FilterWidgetConfig } from './filter-widget';

export type WidgetConfig =
  | ChartWidgetConfig
  | KpiWidgetConfig
  | TableWidgetConfig
  | TextWidgetConfig
  | FilterWidgetConfig;
