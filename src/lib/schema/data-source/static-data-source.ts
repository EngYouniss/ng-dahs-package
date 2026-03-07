// schema/data-source/static-data-source.ts

import { BaseDataSourceConfig } from './base-data-source';

export interface StaticDataSourceConfig extends BaseDataSourceConfig {
  type: 'static';
  data: Record<string, unknown>[];
}
