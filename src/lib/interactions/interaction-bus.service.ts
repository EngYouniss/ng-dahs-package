// interactions/interaction-bus.service.ts

import { Injectable } from '@angular/core';
import { Subject, Observable, filter } from 'rxjs';

export interface DashboardEvent {
  type: string;
  source: string;      // widget id
  payload: Record<string, unknown>;
}

@Injectable()
export class InteractionBus {
  private events$ = new Subject<DashboardEvent>();

  /** بث حدث */
  emit(event: DashboardEvent): void {
    this.events$.next(event);
  }

  /** الاستماع لكل الأحداث */
  allEvents(): Observable<DashboardEvent> {
    return this.events$.asObservable();
  }

  /** الاستماع لنوع محدد */
  on(type: string): Observable<DashboardEvent> {
    return this.events$.pipe(filter(e => e.type === type));
  }

  /** الاستماع لأحداث widget محدد */
  fromWidget(widgetId: string): Observable<DashboardEvent> {
    return this.events$.pipe(filter(e => e.source === widgetId));
  }
}
