// components/renderers/kpi-renderer/kpi-renderer.component.ts

import { Component, Input, inject, computed, signal, OnChanges, SimpleChanges } from '@angular/core';
import { KpiWidgetConfig, KpiColorRule } from '../../../schema/widget/kpi-widget';
import { FormatService } from '../../../core/format/format.service';

@Component({
  selector: 'dash-kpi-renderer',
  standalone: true,
  template: `
    <div class="dash-kpi">
      @if (config.icon) {
        <div class="dash-kpi__icon">{{ config.icon }}</div>
      }
      <div class="dash-kpi__body">
        <div class="dash-kpi__value" [style.color]="valueColor()">
          {{ config.prefix ?? '' }}{{ formattedValue() }}{{ config.suffix ?? '' }}
        </div>
        @if (compareValue() !== null) {
          <div class="dash-kpi__compare" [class.positive]="compareValue()! > 0" [class.negative]="compareValue()! < 0">
            {{ compareValue()! > 0 ? '▲' : '▼' }}
            {{ formattedCompare() }}
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .dash-kpi {
      display: flex;
      align-items: center;
      gap: 16px;
      height: 100%;
      padding: 8px;
    }
    .dash-kpi__icon { font-size: 28px; opacity: 0.8; }
    .dash-kpi__body { flex: 1; }
    .dash-kpi__value {
      font-size: 28px;
      font-weight: 700;
      line-height: 1.2;
      color: var(--dash-text-primary);
    }
    .dash-kpi__compare {
      font-size: 13px;
      margin-top: 4px;
      color: var(--dash-text-secondary);
    }
    .dash-kpi__compare.positive { color: var(--dash-success, #52c41a); }
    .dash-kpi__compare.negative { color: var(--dash-danger, #ff4d4f); }
  `],
})
export class KpiRendererComponent implements OnChanges {
  @Input() config!: KpiWidgetConfig;
  @Input() data: Record<string, unknown>[] = [];

  private formatService = inject(FormatService);

  private _rawValue = signal<unknown>(null);
  private _compareRaw = signal<number | null>(null);

  formattedValue = computed(() => {
    return this.formatService.format(this._rawValue(), this.config?.format);
  });

  valueColor = computed(() => {
    const val = Number(this._rawValue());
    if (isNaN(val)) return this.config?.valueColor ?? 'inherit';

    if (this.config?.colorRules?.length) {
      for (const rule of this.config.colorRules) {
        if (this.matchRule(val, rule)) return rule.color;
      }
    }
    return this.config?.valueColor ?? 'inherit';
  });

  compareValue = this._compareRaw.asReadonly();

  formattedCompare = computed(() => {
    const val = this._compareRaw();
    if (val === null) return '';
    return `${Math.abs(val).toFixed(1)}%`;
  });

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data'] || changes['config']) {
      this.extract();
    }
  }

  private extract(): void {
    const row = this.data?.[0];
    if (!row) {
      this._rawValue.set(null);
      this._compareRaw.set(null);
      return;
    }

    this._rawValue.set(row[this.config.valueField]);

    if (this.config.compareField && row[this.config.compareField] !== undefined) {
      this._compareRaw.set(Number(row[this.config.compareField]));
    } else {
      this._compareRaw.set(null);
    }
  }

  private matchRule(val: number, rule: KpiColorRule): boolean {
    switch (rule.operator) {
      case 'gt':  return val > rule.value;
      case 'lt':  return val < rule.value;
      case 'gte': return val >= rule.value;
      case 'lte': return val <= rule.value;
      case 'eq':  return val === rule.value;
      default:    return false;
    }
  }
}
