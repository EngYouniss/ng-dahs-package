import { BaseDataSource } from './base-data-source';
export interface RestDataSource extends BaseDataSource {
    url: string;
}
