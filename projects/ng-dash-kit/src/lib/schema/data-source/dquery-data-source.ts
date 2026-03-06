import { BaseDataSource } from './base-data-source';
export interface DQueryDataSource extends BaseDataSource {
    query: string;
}
