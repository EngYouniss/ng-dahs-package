import { BaseDataSource } from './base-data-source';
export interface DerivedDataSource extends BaseDataSource {
    sourceIds: string[];
}
