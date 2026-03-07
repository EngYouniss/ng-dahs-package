// schema/dashboard-config.ts

import { LayoutConfig } from './layout';
import { DashboardVariable } from './variable';
import { DataSourceConfig } from './data-source';
import { WidgetConfig } from './widget';
import { ThemeConfig } from './theme';

export interface DashboardConfig {
  /** Schema version — يسمح بالـ migration لاحقًا */
  version: 1;

  /** معرّف فريد للداشبورد */
  id: string;

  title?: string;
  description?: string;

  /** إعدادات الشبكة والتنسيق */
  layout: LayoutConfig;

  /** متغيرات عامة يمكن لأي widget أو data source أن يقرأها */
  variables?: Record<string, DashboardVariable>;

  /** مصادر البيانات — كل مصدر له مفتاح فريد */
  dataSources?: Record<string, DataSourceConfig>;

  /** قائمة الويجتس */
  widgets: WidgetConfig[];

  /** إعدادات الثيم */
  theme?: ThemeConfig;

  /** إعدادات عامة */
  settings?: DashboardSettings;
}

export interface DashboardSettings {
  /** هل يتم تحميل جميع data sources عند فتح الداشبورد؟ */
  autoLoadData?: boolean;

  /** مهلة افتراضية لأي طلب REST بالمللي ثانية */
  defaultTimeoutMs?: number;

  /** هل يُسمح بالـ polling؟ */
  pollingEnabled?: boolean;

  /** RTL أو LTR */
  direction?: 'ltr' | 'rtl';

  /** لغة الداشبورد (مفيد للـ formatters) */
  locale?: string;
}
