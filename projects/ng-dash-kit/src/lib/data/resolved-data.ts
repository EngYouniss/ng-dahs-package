// data/resolved-data.ts

export interface ResolvedData {
    items: Record<string, unknown>[];
    pagination?: {
        pageIndex: number;
        pageSize: number;
        totalItems: number;
        totalPages: number;
    };
}