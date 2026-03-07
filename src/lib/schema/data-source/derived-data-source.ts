// schema/data-source/derived-data-source.ts

import { BaseDataSourceConfig } from './base-data-source';

export interface DerivedDataSourceConfig extends BaseDataSourceConfig {
  type: 'derived';

  /** اسم مصدر البيانات الأصلي */
  source: string;

  /**
   * التحويلات تُطبَّق على نتيجة المصدر الأصلي.
   * (وهذه مختلفة عن transform الموجودة في base —
   *  هنا الـ transform مطلوبة لأنها هي الغرض الأساسي)
   */
}
