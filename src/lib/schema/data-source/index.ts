// schema/data-source/index.ts (barrel)

export * from './base-data-source';
export * from './static-data-source';
export * from './rest-data-source';
export * from './dquery-data-source';
export * from './derived-data-source';
export * from './param-binding';

import { StaticDataSourceConfig } from './static-data-source';
import { RestDataSourceConfig } from './rest-data-source';
import { DQueryDataSourceConfig } from './dquery-data-source';
import { DerivedDataSourceConfig } from './derived-data-source';

export type DataSourceConfig =
  | StaticDataSourceConfig
  | RestDataSourceConfig
  | DQueryDataSourceConfig
  | DerivedDataSourceConfig;
