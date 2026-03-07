// schema/widget/filter-widget.ts

import { BaseWidgetConfig } from './base-widget';

export interface FilterWidgetConfig extends BaseWidgetConfig {
  kind: 'filter';

  /** اسم المتغير الذي يُحدّثه هذا الفلتر */
  variable: string;

  /** نوع عنصر الإدخال */
  inputType: FilterInputType;

  /** تسمية الحقل */
  label?: string;

  /** placeholder */
  placeholder?: string;

  /** خيارات (لـ select / multiselect / radio) */
  staticOptions?: FilterOption[];

  /**
   * خيارات ديناميكية: تُجلب من data source.
   * مفيد جدًا مع CommonDQuery.
   */
  dynamicOptions?: {
    dataSource: string;
    valueField: string;
    labelField: string;
  };

  /** هل يتم تطبيق التغيير مباشرة أم بزر "تطبيق" */
  applyMode?: 'immediate' | 'onSubmit';

  /** عرض زر "مسح" */
  clearable?: boolean;

  /** عرض بحث داخل القائمة */
  searchable?: boolean;

  /** قيمة "الكل" */
  allOption?: { label: string; value: unknown } | false;
}

export type FilterInputType =
  | 'text'
  | 'number'
  | 'select'
  | 'multiselect'
  | 'date'
  | 'dateRange'
  | 'checkbox'
  | 'radio'
  | 'toggle';

export interface FilterOption {
  label: string;
  value: unknown;
  icon?: string;
  color?: string;
}
