// core/state/variable-store.service.ts

import { Injectable, signal, computed, effect } from '@angular/core';
import { DashboardVariable } from '../../schema';
import { ActivatedRoute, Router } from '@angular/router';

@Injectable()
export class VariableStore {
  /** خريطة المتغيرات */
  private _variables = signal<Record<string, DashboardVariable>>({});

  /**
   * signal مشتق: قيم المتغيرات فقط (بدون metadata).
   * مفيد للمقارنة السريعة.
   */
  readonly values = computed(() => {
    const vars = this._variables();
    const result: Record<string, unknown> = {};
    for (const [key, v] of Object.entries(vars)) {
      result[key] = v.value;
    }
    return result;
  });

  constructor(private router: Router, private route: ActivatedRoute) {}

  /** تهيئة المتغيرات من الكونفقريشن */
  init(variables: Record<string, DashboardVariable>): void {
    const merged: Record<string, DashboardVariable> = {};
    for (const [key, def] of Object.entries(variables)) {
      let value = def.defaultValue ?? def.value;

      // محاولة قراءة من URL إذا syncToUrl
      if (def.syncToUrl) {
        const urlKey = (def as any).urlKey ?? key;
        const urlValue = this.route.snapshot.queryParamMap.get(urlKey);
        if (urlValue !== null) {
          value = this.deserialize(urlValue, def.type);
        }
      }

      // محاولة قراءة من localStorage إذا persist
      if (def.persist) {
        const stored = localStorage.getItem(`dashboard_var_${key}`);
        if (stored !== null) {
          try { value = JSON.parse(stored); } catch {}
        }
      }

      merged[key] = { ...def, value };
    }
    this._variables.set(merged);
  }

  /** الحصول على قيمة متغير */
  get(name: string): unknown {
    return this._variables()?.[name]?.value;
  }

  /** الحصول على كل المتغيرات */
  getAll(): Record<string, DashboardVariable> {
    return this._variables();
  }

  /** تحديث قيمة متغير */
  set(name: string, value: unknown): void {
    this._variables.update(vars => {
      const current = vars[name];
      if (!current) return vars;

      const updated = { ...vars, [name]: { ...current, value } };

      // مزامنة مع URL
      if (current.syncToUrl) {
        const urlKey = (current as any).urlKey ?? name;
        this.router.navigate([], {
          queryParams: { [urlKey]: this.serialize(value) },
          queryParamsHandling: 'merge',
          replaceUrl: true
        });
      }

      // حفظ في localStorage
      if (current.persist) {
        localStorage.setItem(`dashboard_var_${name}`, JSON.stringify(value));
      }

      return updated;
    });
  }

  /** إعادة المتغيرات إلى القيم الافتراضية */
  reset(names?: string[]): void {
    this._variables.update(vars => {
      const updated = { ...vars };
      const keys = names ?? Object.keys(vars);
      for (const key of keys) {
        if (updated[key]) {
          updated[key] = { ...updated[key], value: updated[key].defaultValue ?? null };
        }
      }
      return updated;
    });
  }

  /** مراقبة تغيّر متغير محدد */
  watch(name: string) {
    return computed(() => this._variables()?.[name]?.value);
  }

  private serialize(value: unknown): string {
    if (Array.isArray(value)) return value.join(',');
    return String(value ?? '');
  }

  private deserialize(raw: string, type: string): unknown {
    switch (type) {
      case 'number': return Number(raw);
      case 'boolean': return raw === 'true';
      case 'stringArray': return raw.split(',');
      case 'numberArray': return raw.split(',').map(Number);
      default: return raw;
    }
  }
}
