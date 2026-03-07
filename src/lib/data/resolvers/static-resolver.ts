// data/resolvers/static-resolver.ts

import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { StaticDataSourceConfig } from '../../schema/data-source';
import { ResolvedData } from '../resolved-data';

@Injectable()
export class StaticResolver {
  resolve(config: StaticDataSourceConfig): Observable<ResolvedData> {
    return of({ items: config.data ?? [] });
  }
}
