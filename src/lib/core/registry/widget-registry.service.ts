// core/registry/widget-registry.service.ts

import { Injectable, Type } from '@angular/core';

export interface WidgetRendererEntry {
  kind: string;
  component: Type<any>;
}

@Injectable({ providedIn: 'root' })
export class WidgetRegistry {
  private registry = new Map<string, Type<any>>();

  /** تسجيل renderer لنوع widget */
  register(kind: string, component: Type<any>): void {
    this.registry.set(kind, component);
  }

  /** تسجيل مجموعة */
  registerMany(entries: WidgetRendererEntry[]): void {
    for (const entry of entries) {
      this.register(entry.kind, entry.component);
    }
  }

  /** البحث عن renderer */
  resolve(kind: string): Type<any> | undefined {
    return this.registry.get(kind);
  }

  /** التحقق من وجود نوع مسجّل */
  has(kind: string): boolean {
    return this.registry.has(kind);
  }

  /** قائمة الأنواع المسجلة */
  registeredKinds(): string[] {
    return Array.from(this.registry.keys());
  }
}
