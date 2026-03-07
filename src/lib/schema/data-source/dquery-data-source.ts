// schema/data-source/dquery-data-source.ts

import { BaseDataSourceConfig } from './base-data-source';
import { ParamBinding } from './param-binding';

/**
 * مصدر بيانات يعتمد على CommonDQuery.
 * يُرسل الطلب كـ JSON POST إلى الـ endpoint المحدد.
 */
export interface DQueryDataSourceConfig extends BaseDataSourceConfig {
  type: 'dquery';

  /** URL الخاص بالـ CommonDQuery endpoint (مثلاً "/api/query") */
  endpoint: string;

  /**
   * تعريف الكيان الجذري.
   * يجب أن يحتوي على إدخال واحد فقط.
   * مثال: { "o": "Order" }
   */
  let: Record<string, string>;

  /**
   * الحقول المطلوبة (الـ projection).
   * المفتاح = اسم الحقل في النتيجة.
   * القيمة = التعبير (expression).
   *
   * أمثلة:
   *   "OrderId": "o.Id"
   *   "CustomerName": "o.Customer.Name"
   *   "Total": "sum(o.Total)"
   *   "Tax": "o.Total * 0.15"
   */
  expression: Record<string, string>;

  /**
   * فلاتر ديناميكية.
   * يمكن أن تكون ثابتة أو مرتبطة بـ variables.
   */
  filtersV3?: DQueryFilterGroup;

  /**
   * فلاتر إضافية يتم حقنها ديناميكيًا من الـ variables.
   * هذه تُدمج مع filtersV3 تلقائيًا.
   */
  dynamicFilters?: DQueryDynamicFilter[];

  /** حقل التجميع */
  groupBy?: string;

  /** البحث النصي */
  search?: string | ParamBinding;

  /** الترتيب — مثلاً "o.Total desc" */
  sort?: string | ParamBinding;

  /** رقم الصفحة (يمكن ربطه بـ variable) */
  page?: number | ParamBinding;

  /** حجم الصفحة */
  pageSize?: number | ParamBinding;

  /** headers إضافية (مثلاً Authorization) */
  headers?: Record<string, string>;

  /** هل نحتفظ بمعلومات الـ pagination في الاستجابة؟ */
  includePagination?: boolean;

  /** polling بالمللي ثانية */
  pollingMs?: number;

  /** cache بالمللي ثانية */
  cacheTtlMs?: number;
}

/**
 * مجموعة فلاتر وفقًا لـ CommonDQuery FiltersV3
 */
export interface DQueryFilterGroup {
  condition: 'AND' | 'OR';
  rules: Array<DQueryFilterRule | DQueryFilterGroup>;
}

export interface DQueryFilterRule {
  field: string;
  operator: DQueryOperator;
  value: unknown;
}

export type DQueryOperator =
  | 'equal'
  | 'notEqual'
  | 'contains'
  | 'notContains'
  | 'startsWith'
  | 'endsWith'
  | 'greater'
  | 'greaterOrEqual'
  | 'less'
  | 'lessOrEqual'
  | 'in'
  | 'notIn'
  | 'isNull'
  | 'isNotNull';

/**
 * فلتر ديناميكي يقرأ قيمته من variable.
 * يُضاف إلى filtersV3 فقط إذا كانت القيمة غير فارغة.
 */
export interface DQueryDynamicFilter {
  field: string;
  operator: DQueryOperator;

  /** اسم الـ variable الذي تُقرأ منه القيمة */
  fromVariable: string;

  /** هل يُتجاهل الفلتر إذا كانت القيمة فارغة أو null؟ (افتراضي: true) */
  ignoreIfEmpty?: boolean;
}
