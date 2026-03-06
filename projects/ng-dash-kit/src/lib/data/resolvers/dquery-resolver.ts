import { Injectable, Inject, Optional } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, timer, switchMap } from 'rxjs';
import {
    DQueryDataSourceConfig,
    DQueryFilterGroup,
    DQueryFilterRule
} from '../../schema/data-source/dquery-data-source';
import { VariableStore } from '../../core/state/variable-store.service';
import {
    DASHBOARD_API_BASE_URL,
    DASHBOARD_HTTP_INTERCEPTOR,
    DashboardHttpInterceptorFn
} from '../../core/tokens';

export interface DQueryResponse<T = Record<string, unknown>> {
    items: T[];
    pageInfo: {
        pageIndex: number;
        pageSize: number;
        totalItems: number;
        totalPages: number;
    };
}

export interface ResolvedData {
    items: Record<string, unknown>[];
    pagination?: DQueryResponse['pageInfo'];
}

@Injectable()
export class DQueryResolver {
    constructor(
        private http: HttpClient,
        private variableStore: VariableStore,
        @Optional() @Inject(DASHBOARD_API_BASE_URL) private baseUrl: string,
        @Optional() @Inject(DASHBOARD_HTTP_INTERCEPTOR) private interceptor: DashboardHttpInterceptorFn
    ) { }

    /**
     * بناء الـ JSON request من الكونفقريشن وإرساله.
     */
    resolve(config: DQueryDataSourceConfig): Observable<ResolvedData> {
        const buildAndFetch = () => {
            const body = this.buildRequestBody(config);
            const url = this.resolveUrl(config.endpoint);
            const headers = this.resolveHeaders(config.headers ?? {});

            return this.http.post<DQueryResponse>(url, body, { headers }).pipe(
                map(response => ({
                    items: response.items ?? [],
                    pagination: config.includePagination ? response.pageInfo : undefined
                }))
            );
        };

        // هل نحتاج polling؟
        if (config.pollingMs && config.pollingMs > 0) {
            return timer(0, config.pollingMs).pipe(
                switchMap(() => buildAndFetch())
            );
        }

        return buildAndFetch();
    }

    /**
     * بناء body الطلب وفقًا لـ CommonDQuery spec.
     */
    private buildRequestBody(config: DQueryDataSourceConfig): Record<string, unknown> {
        const body: Record<string, unknown> = {
            let: config.let,
            expression: config.expression,
        };

        // بناء الفلاتر
        const filters = this.buildFilters(config);
        if (filters) {
            body['filtersV3'] = filters;
        }

        // groupBy
        if (config.groupBy) {
            body['groupBy'] = config.groupBy;
        }

        // search
        const search = this.resolveBinding(config.search);
        if (search) {
            body['search'] = search;
        }

        // sort
        const sort = this.resolveBinding(config.sort);
        if (sort) {
            body['sort'] = sort;
        }

        // paging
        body['page'] = this.resolveBinding(config.page) ?? 1;
        body['pageSize'] = this.resolveBinding(config.pageSize) ?? 20;

        return body;
    }

    /**
     * بناء الفلاتر: دمج الفلاتر الثابتة مع الديناميكية.
     */
    private buildFilters(config: DQueryDataSourceConfig): DQueryFilterGroup | null {
        const rules: Array<DQueryFilterRule | DQueryFilterGroup> = [];

        // الفلاتر الثابتة
        if (config.filtersV3) {
            rules.push(...(config.filtersV3.rules ?? []));
        }

        // الفلاتر الديناميكية من المتغيرات
        if (config.dynamicFilters?.length) {
            for (const df of config.dynamicFilters) {
                const value = this.variableStore.get(df.fromVariable);
                const ignoreIfEmpty = df.ignoreIfEmpty !== false; // افتراضي true

                if (ignoreIfEmpty && this.isEmpty(value)) {
                    continue;
                }

                rules.push({
                    field: df.field,
                    operator: df.operator,
                    value
                });
            }
        }

        if (rules.length === 0) return null;

        return {
            condition: config.filtersV3?.condition ?? 'AND',
            rules
        };
    }

    /**
     * حل قيمة binding — إما من variable أو قيمة ثابتة.
     */
    private resolveBinding(binding: unknown): unknown {
        if (binding === null || binding === undefined) return undefined;

        if (typeof binding === 'object' && binding !== null) {
            if ('fromVariable' in binding) {
                return this.variableStore.get((binding as any).fromVariable);
            }
            if ('value' in binding) {
                return (binding as any).value;
            }
        }

        return binding;
    }

    private resolveUrl(endpoint: string): string {
        if (endpoint.startsWith('http')) return endpoint;
        const base = this.baseUrl ?? '';
        return `${base}${endpoint}`;
    }

    private resolveHeaders(headers: Record<string, string>): Record<string, string> {
        // We explicitly type the result variable to Record<string, string>
        // to prevent the narrow inference of { 'Content-Type': string }
        let result: Record<string, string> = { 'Content-Type': 'application/json', ...headers };
        if (this.interceptor) {
            result = this.interceptor(result);
        }
        return result;
    }

    private isEmpty(value: unknown): boolean {
        if (value === null || value === undefined || value === '') return true;
        if (Array.isArray(value) && value.length === 0) return true;
        return false;
    }
}