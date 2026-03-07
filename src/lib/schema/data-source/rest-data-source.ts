// schema/data-source/rest-data-source.ts

import { BaseDataSourceConfig } from './base-data-source';
import { ParamBinding } from './param-binding';

export interface RestDataSourceConfig extends BaseDataSourceConfig {
  type: 'rest';
  url: string;
  method?: 'GET' | 'POST';

  /** query params — يمكن ربطها بـ variables */
  queryParams?: Record<string, ParamBinding>;

  /** body للـ POST requests */
  body?: Record<string, unknown>;

  /** headers إضافية */
  headers?: Record<string, string>;

  /** مسار الوصول إلى المصفوفة في الاستجابة (مثلاً "data.items") */
  resultPath?: string;

  /** polling بالمللي ثانية (0 = بدون polling) */
  pollingMs?: number;

  /** مدة الـ cache بالمللي ثانية */
  cacheTtlMs?: number;
}
