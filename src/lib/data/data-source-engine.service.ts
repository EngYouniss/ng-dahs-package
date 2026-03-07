// data/data-source-engine.service.ts  (النسخة المُعاد هيكلتها)

import { Injectable } from '@angular/core';
import { Observable, of, BehaviorSubject, Subscription } from 'rxjs';
import { map, catchError, tap } from 'rxjs/operators';
import { DataSourceConfig, DerivedDataSourceConfig } from '../schema/data-source';
import { TransformPipeline } from './transform/transform-pipeline.service';
import { DataCacheService } from './cache/data-cache.service';
import { StaticResolver } from './resolvers/static-resolver';
import { RestResolver } from './resolvers/rest-resolver';
import { DQueryResolver } from './resolvers/dquery-resolver';
import { DerivedResolver } from './resolvers/derived-resolver';
import { ResolvedData } from './resolved-data';

export interface DataSourceState {
  status: 'idle' | 'loading' | 'success' | 'error';
  data: Record<string, unknown>[];
  pagination?: ResolvedData['pagination'];
  error?: string;
  lastUpdated?: Date;
}

@Injectable()
export class DataSourceEngine {
  private states = new Map<string, BehaviorSubject<DataSourceState>>();
  private subscriptions = new Map<string, Subscription>();

  constructor(
    private transformPipeline: TransformPipeline,
    private cache: DataCacheService,
    private staticResolver: StaticResolver,
    private restResolver: RestResolver,
    private dqueryResolver: DQueryResolver,
    private derivedResolver: DerivedResolver
  ) {}

  init(dataSources: Record<string, DataSourceConfig>): void {
    // تنظيف أي subscriptions سابقة
    this.dispose();

    for (const key of Object.keys(dataSources)) {
      this.states.set(key, new BehaviorSubject<DataSourceState>({
        status: 'idle',
        data: [],
      }));
    }
  }

  getState$(name: string): Observable<DataSourceState> {
    const subject = this.states.get(name);
    if (!subject) {
      return of({ status: 'error' as const, data: [], error: `DataSource "${name}" not found` });
    }
    return subject.asObservable();
  }

  getCurrentState(name: string): DataSourceState | undefined {
    return this.states.get(name)?.value;
  }

  load(name: string, config: DataSourceConfig): void {
    const subject = this.states.get(name);
    if (!subject) return;

    // فحص الكاش
    const ttl = (config as any).cacheTtlMs;
    if (ttl) {
      const cached = this.cache.get(name);
      if (cached) {
        subject.next({
          status: 'success',
          data: cached.data,
          pagination: cached.pagination,
          lastUpdated: new Date(),
        });
        return;
      }
    }

    // إلغاء أي طلب سابق (polling مثلاً)
    this.subscriptions.get(name)?.unsubscribe();

    subject.next({ ...subject.value, status: 'loading' });

    const source$ = this.resolveByType(name, config);

    const sub = source$.pipe(
      map(resolved => {
        let items = resolved.items;
        if (config.transform?.length) {
          items = this.transformPipeline.execute(items, config.transform);
        }
        return { items, pagination: resolved.pagination };
      }),
      tap(result => {
        if (ttl) {
          this.cache.set(name, result.items, ttl, result.pagination);
        }
      }),
      catchError(err => {
        subject.next({
          status: 'error',
          data: [],
          error: err?.message ?? String(err),
        });
        return of(null);
      })
    ).subscribe(result => {
      if (result) {
        subject.next({
          status: 'success',
          data: result.items,
          pagination: result.pagination,
          lastUpdated: new Date(),
        });
      }
    });

    this.subscriptions.set(name, sub);
  }

  refresh(name: string, config: DataSourceConfig): void {
    this.cache.invalidate(name);
    this.load(name, config);
  }

  dispose(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
    this.subscriptions.clear();
    this.states.clear();
    this.cache.invalidateAll();
  }

  private resolveByType(name: string, config: DataSourceConfig): Observable<ResolvedData> {
    switch (config.type) {
      case 'static':
        return this.staticResolver.resolve(config);

      case 'rest':
        return this.restResolver.resolve(config);

      case 'dquery':
        return this.dqueryResolver.resolve(config);

      case 'derived':
        return this.resolveDerived(config);

      default:
        return of({ items: [] });
    }
  }

  private resolveDerived(config: DerivedDataSourceConfig): Observable<ResolvedData> {
    const sourceState$ = this.getState$(config.source);
    return this.derivedResolver.resolve(config, sourceState$);
  }
}
