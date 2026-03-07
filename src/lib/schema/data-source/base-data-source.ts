// schema/data-source/base-data-source.ts

import { TransformConfig } from '../transform';

export interface BaseDataSourceConfig {
  type: string;

  /**
   * تحويلات تُطبَّق على البيانات بعد جلبها (client-side).
   * مفيدة للتنسيق والتحضير قبل التمرير للويجت.
   */
  transform?: TransformConfig[];
}
