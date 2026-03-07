// data/resolvers/rest-resolver.ts

import { Injectable, Inject, Optional } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, timer, switchMap, map } from 'rxjs';
import { RestDataSourceConfig, ParamBinding } from '../../schema/data-source';
import { VariableStore } from '../../core/state/variable-store.service';
import {
  DASHBOARD_API_BASE_URL,
  DASHBOARD_HTTP_INTERCEPTOR,
  DashboardHttpInterceptorFn
} from '../../core/tokens';
import { ResolvedData } from '../resolved-data';
import { safeAccess } from '../../utils/safe-access';

@Injectable()
export class RestResolver {
  constructor(
    private http: HttpClient,
    private variableStore: VariableStore,
    @Optional() @Inject(DASHBOARD_API_BASE_URL) private baseUrl: string,
    @Optional() @Inject(DASHBOARD_HTTP_INTERCEPTOR) private interceptor: DashboardHttpInterceptorFn
  ) {}

  resolve(config: RestDataSourceConfig): Observable<ResolvedData> {
    const buildAndFetch = () => {
      const url = this.buildUrl(config);
      const headers = this.buildHeaders(config.headers ?? {});

      const request$ = config.method === 'POST'
        ? this.http.post<unknown>(url, config.body ?? {}, { headers })
        : this.http.get<unknown>(url, { headers });

      return request$.pipe(
        map(response => {
          let items: Record<string, unknown>[];

          if (config.resultPath) {
            items = safeAccess(response, config.resultPath) as Record<string, unknown>[] ?? [];
          } else if (Array.isArray(response)) {
            items = response;
          } else {
            const r = response as any;
            items = r.items ?? r.data ?? r.results ?? [];
          }

          return { items } as ResolvedData;
        })
      );
    };

    if (config.pollingMs && config.pollingMs > 0) {
      return timer(0, config.pollingMs).pipe(switchMap(() => buildAndFetch()));
    }

    return buildAndFetch();
  }

  private buildUrl(config: RestDataSourceConfig): string {
    let url = config.url;
    if (!url.startsWith('http') && this.baseUrl) {
      url = `${this.baseUrl}${url}`;
    }

    if (!config.queryParams) return url;

    const params = new URLSearchParams();
    for (const [key, binding] of Object.entries(config.queryParams)) {
      const val = this.resolveBinding(binding);
      if (val !== undefined && val !== null && val !== '') {
        params.set(key, String(val));
      }
    }

    const qs = params.toString();
    return qs ? `${url}${url.includes('?') ? '&' : '?'}${qs}` : url;
  }

  private resolveBinding(binding: ParamBinding): unknown {
    if (typeof binding === 'object' && 'fromVariable' in binding) {
      return this.variableStore.get(binding.fromVariable);
    }
    if (typeof binding === 'object' && 'value' in binding) {
      return binding.value;
    }
    return binding;
  }

  private buildHeaders(headers: Record<string, string>): Record<string, string> {
    let result = { ...headers };
    if (this.interceptor) {
      result = this.interceptor(result);
    }
    return result;
  }
}
