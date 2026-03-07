// components/renderers/filter-renderer/filter-renderer.component.ts

import {
  Component, Input, inject, signal, computed,
  OnChanges, OnInit, SimpleChanges
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  FilterWidgetConfig,
  FilterOption
} from '../../../schema/widget/filter-widget';
import { VariableStore } from '../../../core/state/variable-store.service';
import { DataSourceEngine } from '../../../data/data-source-engine.service';
import { map } from 'rxjs/operators';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'dash-filter-renderer',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="dash-filter">
      @if (config.label) {
        <label class="dash-filter__label">{{ config.label }}</label>
      }

      @switch (config.inputType) {
        @case ('select') {
          <select
            class="dash-filter__input"
            [ngModel]="currentValue()"
            (ngModelChange)="onChange($event)"
          >
            @if (config.allOption) {
              <option [ngValue]="config.allOption.value">{{ config.allOption.label }}</option>
            }
            @for (opt of allOptions(); track opt.value) {
              <option [ngValue]="opt.value">{{ opt.label }}</option>
            }
          </select>
        }

        @case ('multiselect') {
          <select
            class="dash-filter__input"
            multiple
            [ngModel]="currentValue()"
            (ngModelChange)="onChange($event)"
          >
            @for (opt of allOptions(); track opt.value) {
              <option [ngValue]="opt.value">{{ opt.label }}</option>
            }
          </select>
        }

        @case ('text') {
          <input
            type="text"
            class="dash-filter__input"
            [placeholder]="config.placeholder ?? ''"
            [ngModel]="currentValue()"
            (ngModelChange)="onInputChange($event)"
          />
        }

        @case ('number') {
          <input
            type="number"
            class="dash-filter__input"
            [placeholder]="config.placeholder ?? ''"
            [ngModel]="currentValue()"
            (ngModelChange)="onChange($event)"
          />
        }

        @case ('date') {
          <input
            type="date"
            class="dash-filter__input"
            [ngModel]="currentValue()"
            (ngModelChange)="onChange($event)"
          />
        }

        @case ('dateRange') {
          <div class="dash-filter__range">
            <input
              type="date"
              class="dash-filter__input"
              [ngModel]="rangeFrom()"
              (ngModelChange)="onRangeChange('from', $event)"
            />
            <span>—</span>
            <input
              type="date"
              class="dash-filter__input"
              [ngModel]="rangeTo()"
              (ngModelChange)="onRangeChange('to', $event)"
            />
          </div>
        }

        @case ('toggle') {
          <label class="dash-filter__toggle">
            <input
              type="checkbox"
              [ngModel]="currentValue()"
              (ngModelChange)="onChange($event)"
            />
            <span>{{ config.placeholder ?? '' }}</span>
          </label>
        }

        @case ('checkbox') {
          <label class="dash-filter__toggle">
            <input
              type="checkbox"
              [ngModel]="currentValue()"
              (ngModelChange)="onChange($event)"
            />
            <span>{{ config.placeholder ?? '' }}</span>
          </label>
        }

        @case ('radio') {
          <div class="dash-filter__radio-group">
            @if (config.allOption) {
              <label>
                <input
                  type="radio"
                  [name]="config.variable"
                  [value]="config.allOption.value"
                  [checked]="currentValue() === config.allOption.value"
                  (change)="onChange(config.allOption!.value)"
                />
                {{ config.allOption.label }}
              </label>
            }
            @for (opt of allOptions(); track opt.value) {
              <label>
                <input
                  type="radio"
                  [name]="config.variable"
                  [value]="opt.value"
                  [checked]="currentValue() === opt.value"
                  (change)="onChange(opt.value)"
                />
                {{ opt.label }}
              </label>
            }
          </div>
        }
      }

      @if (config.clearable && currentValue()) {
        <button class="dash-filter__clear" (click)="onClear()">✕</button>
      }
    </div>
  `,
  styles: [`
    .dash-filter { display: flex; flex-direction: column; gap: 4px; height: 100%; justify-content: center; padding: 8px; }
    .dash-filter__label { font-size: 12px; font-weight: 600; color: var(--dash-text-secondary); }
    .dash-filter__input {
      padding: 6px 10px;
      border: 1px solid var(--dash-border, #d9d9d9);
      border-radius: 4px;
      font-size: 13px;
      background: var(--dash-surface, #fff);
      color: var(--dash-text-primary);
      width: 100%;
    }
    .dash-filter__range { display: flex; align-items: center; gap: 8px; }
    .dash-filter__range .dash-filter__input { flex: 1; }
    .dash-filter__toggle { display: flex; align-items: center; gap: 8px; font-size: 13px; cursor: pointer; }
    .dash-filter__radio-group { display: flex; flex-wrap: wrap; gap: 8px; font-size: 13px; }
    .dash-filter__radio-group label { display: flex; align-items: center; gap: 4px; cursor: pointer; }
    .dash-filter__clear {
      position: absolute;
      top: 4px;
      right: 4px;
      border: none;
      background: none;
      cursor: pointer;
      color: var(--dash-text-secondary);
      font-size: 12px;
    }
  `],
})
export class FilterRendererComponent implements OnInit, OnChanges {
  @Input() config!: FilterWidgetConfig;

  private variableStore = inject(VariableStore);
  private dataSourceEngine = inject(DataSourceEngine);

  private _dynamicOptions = signal<FilterOption[]>([]);
  private debounceTimer: any;

  currentValue = computed(() => this.variableStore.watch(this.config?.variable)?.());

  allOptions = computed(() => {
    const staticOpts = this.config?.staticOptions ?? [];
    const dynamicOpts = this._dynamicOptions();
    return [...staticOpts, ...dynamicOpts];
  });

  rangeFrom = computed(() => {
    const val = this.currentValue() as any;
    return val?.from ?? '';
  });

  rangeTo = computed(() => {
    const val = this.currentValue() as any;
    return val?.to ?? '';
  });

  ngOnInit(): void {
    this.loadDynamicOptions();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['config']) {
      this.loadDynamicOptions();
    }
  }

  onChange(value: unknown): void {
    if (this.config.applyMode !== 'onSubmit') {
      this.variableStore.set(this.config.variable, value);
    }
  }

  onInputChange(value: string): void {
    // debounce للـ text input
    clearTimeout(this.debounceTimer);
    this.debounceTimer = setTimeout(() => {
      this.onChange(value);
    }, 300);
  }

  onRangeChange(part: 'from' | 'to', value: string): void {
    const current = (this.currentValue() ?? {}) as any;
    this.onChange({ ...current, [part]: value });
  }

  onClear(): void {
    const defaultVal = this.variableStore.getAll()[this.config.variable]?.defaultValue ?? '';
    this.variableStore.set(this.config.variable, defaultVal);
  }

  private loadDynamicOptions(): void {
    const dynConfig = this.config?.dynamicOptions;
    if (!dynConfig) return;

    this.dataSourceEngine.getState$(dynConfig.dataSource).pipe(
      map(state => {
        if (state.status !== 'success') return [];
        return state.data.map(row => ({
          label: String(row[dynConfig.labelField] ?? ''),
          value: row[dynConfig.valueField],
        }));
      })
    ).subscribe(opts => {
      this._dynamicOptions.set(opts);
    });
  }
}
