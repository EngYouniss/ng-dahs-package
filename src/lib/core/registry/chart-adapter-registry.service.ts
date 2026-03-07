// core/registry/chart-adapter-registry.service.ts

import { Injectable } from '@angular/core';
import { ChartAdapter } from '../../adapters/echarts/chart-adapters/chart-adapter.interface';

@Injectable({ providedIn: 'root' })
export class ChartAdapterRegistry {
  private adapters = new Map<string, ChartAdapter>();

  register(adapter: ChartAdapter): void {
    this.adapters.set(adapter.type, adapter);
  }

  registerMany(adapters: ChartAdapter[]): void {
    adapters.forEach(a => this.register(a));
  }

  resolve(chartType: string): ChartAdapter | undefined {
    return this.adapters.get(chartType);
  }

  has(chartType: string): boolean {
    return this.adapters.has(chartType);
  }
}
