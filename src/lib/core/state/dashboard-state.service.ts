// core/state/dashboard-state.service.ts

import { Injectable, signal, computed } from '@angular/core';

export type DashboardPhase = 'idle' | 'validating' | 'initializing' | 'loading' | 'ready' | 'error';

export interface DashboardStateSnapshot {
  phase: DashboardPhase;
  error?: string;
  widgetCount: number;
  loadedDataSources: number;
  totalDataSources: number;
}

@Injectable()
export class DashboardStateService {
  private _phase = signal<DashboardPhase>('idle');
  private _error = signal<string | undefined>(undefined);
  private _widgetCount = signal(0);
  private _loadedDS = signal(0);
  private _totalDS = signal(0);

  readonly phase = this._phase.asReadonly();
  readonly error = this._error.asReadonly();

  readonly isReady = computed(() => this._phase() === 'ready');
  readonly isLoading = computed(() =>
    this._phase() === 'loading' || this._phase() === 'initializing'
  );
  readonly hasError = computed(() => this._phase() === 'error');

  readonly progress = computed(() => {
    const total = this._totalDS();
    return total === 0 ? 100 : Math.round((this._loadedDS() / total) * 100);
  });

  readonly snapshot = computed<DashboardStateSnapshot>(() => ({
    phase: this._phase(),
    error: this._error(),
    widgetCount: this._widgetCount(),
    loadedDataSources: this._loadedDS(),
    totalDataSources: this._totalDS(),
  }));

  setPhase(phase: DashboardPhase, error?: string): void {
    this._phase.set(phase);
    if (error !== undefined) this._error.set(error);
  }

  setWidgetCount(count: number): void {
    this._widgetCount.set(count);
  }

  setDataSourceCounts(loaded: number, total: number): void {
    this._loadedDS.set(loaded);
    this._totalDS.set(total);
  }

  incrementLoaded(): void {
    this._loadedDS.update(v => v + 1);
  }

  reset(): void {
    this._phase.set('idle');
    this._error.set(undefined);
    this._widgetCount.set(0);
    this._loadedDS.set(0);
    this._totalDS.set(0);
  }
}
