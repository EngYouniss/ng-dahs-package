// adapters/echarts/echarts-factory.service.ts

import { Injectable, NgZone } from '@angular/core';
import * as echarts from 'echarts';
import { EChartsType } from 'echarts';

export interface EChartsInstance {
  instance: EChartsType;
  resize(): void;
  dispose(): void;
  setOption(option: Record<string, unknown>, notMerge?: boolean): void;
  onEvent(eventName: string, callback: (params: any) => void): void;
}

@Injectable({ providedIn: 'root' })
export class EChartsFactory {
  private instances = new Map<string, EChartsInstance>();

  constructor(private ngZone: NgZone) {}

  create(
    container: HTMLElement,
    id: string,
    themeName?: string | object
  ): EChartsInstance {
    // تنظيف instance سابق
    this.dispose(id);

    // إنشاء خارج Angular Zone لتجنب change detection غير ضروري
    let instance!: EChartsType;
    this.ngZone.runOutsideAngular(() => {
      instance = echarts.init(container, themeName as any, {
        renderer: 'canvas',
      });
    });

    const wrapper: EChartsInstance = {
      instance,

      resize: () => {
        this.ngZone.runOutsideAngular(() => {
          instance.resize({ animation: { duration: 200 } });
        });
      },

      dispose: () => {
        if (!instance.isDisposed()) {
          instance.dispose();
        }
        this.instances.delete(id);
      },

      setOption: (option: Record<string, unknown>, notMerge = false) => {
        this.ngZone.runOutsideAngular(() => {
          instance.setOption(option as any, { notMerge });
        });
      },

      onEvent: (eventName: string, callback: (params: any) => void) => {
        instance.on(eventName, (params: any) => {
          this.ngZone.run(() => callback(params));
        });
      },
    };

    this.instances.set(id, wrapper);
    return wrapper;
  }

  get(id: string): EChartsInstance | undefined {
    return this.instances.get(id);
  }

  dispose(id: string): void {
    const existing = this.instances.get(id);
    if (existing) {
      existing.dispose();
    }
  }

  disposeAll(): void {
    this.instances.forEach(inst => inst.dispose());
    this.instances.clear();
  }

  /**
   * تسجيل ثيم مخصص في ECharts
   */
  registerTheme(name: string, themeObj: Record<string, unknown>): void {
    echarts.registerTheme(name, themeObj as any);
  }
}
