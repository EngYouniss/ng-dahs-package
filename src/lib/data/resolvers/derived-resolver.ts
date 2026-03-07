// data/resolvers/derived-resolver.ts

import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { DerivedDataSourceConfig } from '../../schema/data-source';
import { TransformPipeline } from '../transform/transform-pipeline.service';
import { ResolvedData } from '../resolved-data';
import { DataSourceState } from '../data-source-engine.service';

/**
 * Derived resolver يأخذ callback لقراءة حالة المصدر الأصلي
 * بدلاً من الاعتماد على DataSourceEngine مباشرة (يمنع circular dependency).
 */
@Injectable()
export class DerivedResolver {
  constructor(private transformPipeline: TransformPipeline) {}

  resolve(
    config: DerivedDataSourceConfig,
    sourceState$: Observable<DataSourceState>
  ): Observable<ResolvedData> {
    return sourceState$.pipe(
      map(state => {
        let items = state.data ?? [];
        if (config.transform?.length) {
          items = this.transformPipeline.execute(items, config.transform);
        }
        return { items };
      })
    );
  }
}
