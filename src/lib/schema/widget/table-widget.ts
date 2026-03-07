// schema/widget/table-widget.ts

import { BaseWidgetConfig } from './base-widget';
import { FormatConfig } from '../format';
import { KpiColorRule } from './kpi-widget';

export interface TableWidgetConfig extends BaseWidgetConfig {
  kind: 'table';

  columns: TableColumnConfig[];

  /** هل يتم دعم الـ pagination داخل الجدول */
  pagination?: {
    enabled: boolean;
    pageSize?: number;
    pageSizeOptions?: number[];
  };

  /** هل يمكن ترتيب الأعمدة */
  sortable?: boolean;

  /** هل يمكن البحث في الجدول */
  searchable?: boolean;

  /** هل يُعرض شريط أعلى الجدول */
  showToolbar?: boolean;

  /** عدد الصفوف الأقصى (إذا لا توجد pagination) */
  maxRows?: number;

  /** virtual scroll للبيانات الكبيرة */
  virtualScroll?: boolean;

  /**
   * إذا كان مصدر البيانات dquery، يمكن ربط الـ pagination
   * مباشرة بالـ server-side paging.
   */
  serverSidePaging?: boolean;
}

export interface TableColumnConfig {
  /** حقل البيانات */
  field: string;

  /** العنوان المعروض */
  header: string;

  /** عرض العمود */
  width?: string;

  /** نوع العمود */
  type?: 'text' | 'number' | 'date' | 'boolean' | 'badge' | 'link';

  /** تنسيق القيمة */
  format?: FormatConfig;

  /** قابل للترتيب */
  sortable?: boolean;

  /** مرئي افتراضيًا */
  visible?: boolean;

  /** محاذاة */
  align?: 'left' | 'center' | 'right';

  /** ألوان مشروطة */
  colorRules?: KpiColorRule[];
}
