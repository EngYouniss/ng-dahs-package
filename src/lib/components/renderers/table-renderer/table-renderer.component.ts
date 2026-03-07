// components/renderers/table-renderer/table-renderer.component.ts

import {
  Component, Input, Output, EventEmitter, inject,
  signal, computed, OnChanges, SimpleChanges
} from '@angular/core';
import { TableWidgetConfig, TableColumnConfig } from '../../../schema/widget/table-widget';
import { FormatService } from '../../../core/format/format.service';

@Component({
  selector: 'dash-table-renderer',
  standalone: true,
  template: `
    <div class="dash-table-wrapper">
      @if (config.searchable && config.showToolbar !== false) {
        <div class="dash-table-toolbar">
          <input
            type="text"
            class="dash-table-search"
            placeholder="بحث..."
            [value]="searchTerm()"
            (input)="onSearch($event)"
          />
        </div>
      }

      <div class="dash-table-scroll" [class.virtual]="config.virtualScroll">
        <table class="dash-table">
          <thead>
            <tr>
              @for (col of visibleColumns(); track col.field) {
                <th
                  [style.width]="col.width ?? 'auto'"
                  [style.textAlign]="col.align ?? 'left'"
                  [class.sortable]="col.sortable !== false && config.sortable"
                  (click)="onSort(col)"
                >
                  {{ col.header }}
                  @if (sortField() === col.field) {
                    <span class="sort-icon">{{ sortDir() === 'asc' ? '▲' : '▼' }}</span>
                  }
                </th>
              }
            </tr>
          </thead>
          <tbody>
            @for (row of pagedData(); track $index) {
              <tr>
                @for (col of visibleColumns(); track col.field) {
                  <td
                    [style.textAlign]="col.align ?? 'left'"
                    [style.color]="getCellColor(row, col)"
                  >
                    {{ formatCell(row[col.field], col) }}
                  </td>
                }
              </tr>
            } @empty {
              <tr>
                <td [attr.colspan]="visibleColumns().length" class="dash-table-empty">
                  لا توجد بيانات
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      @if (config.pagination?.enabled && !config.serverSidePaging) {
        <div class="dash-table-pagination">
          <button [disabled]="currentPage() <= 1" (click)="goToPage(currentPage() - 1)">‹</button>
          <span>{{ currentPage() }} / {{ totalPages() }}</span>
          <button [disabled]="currentPage() >= totalPages()" (click)="goToPage(currentPage() + 1)">›</button>
        </div>
      }
    </div>
  `,
  styles: [`
    .dash-table-wrapper { height: 100%; display: flex; flex-direction: column; overflow: hidden; }
    .dash-table-toolbar { padding: 8px; border-bottom: 1px solid var(--dash-border, #d9d9d9); }
    .dash-table-search {
      width: 100%;
      padding: 6px 12px;
      border: 1px solid var(--dash-border, #d9d9d9);
      border-radius: 4px;
      font-size: 13px;
      background: var(--dash-surface, #fff);
      color: var(--dash-text-primary, #333);
    }
    .dash-table-scroll { flex: 1; overflow: auto; }
    .dash-table { width: 100%; border-collapse: collapse; font-size: 13px; }
    .dash-table th {
      padding: 10px 12px;
      background: var(--dash-background, #fafafa);
      border-bottom: 2px solid var(--dash-border, #d9d9d9);
      font-weight: 600;
      color: var(--dash-text-primary);
      position: sticky;
      top: 0;
      z-index: 1;
      user-select: none;
    }
    .dash-table th.sortable { cursor: pointer; }
    .dash-table th.sortable:hover { background: var(--dash-border, #e8e8e8); }
    .sort-icon { font-size: 10px; margin-inline-start: 4px; }
    .dash-table td {
      padding: 8px 12px;
      border-bottom: 1px solid var(--dash-border, #f0f0f0);
      color: var(--dash-text-primary);
    }
    .dash-table tbody tr:hover { background: rgba(0,0,0,0.02); }
    .dash-table-empty { text-align: center; padding: 32px; color: var(--dash-text-secondary); }
    .dash-table-pagination {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 12px;
      padding: 8px;
      border-top: 1px solid var(--dash-border, #d9d9d9);
      font-size: 13px;
    }
    .dash-table-pagination button {
      padding: 4px 10px;
      border: 1px solid var(--dash-border);
      border-radius: 4px;
      background: var(--dash-surface);
      cursor: pointer;
      color: var(--dash-text-primary);
    }
    .dash-table-pagination button:disabled { opacity: 0.4; cursor: default; }
  `],
})
export class TableRendererComponent implements OnChanges {
  @Input() config!: TableWidgetConfig;
  @Input() data: Record<string, unknown>[] = [];
  @Input() pagination?: any;

  @Output() sortChange = new EventEmitter<{ field: string; direction: 'asc' | 'desc' }>();
  @Output() pageChange = new EventEmitter<number>();

  private formatService = inject(FormatService);

  searchTerm = signal('');
  sortField = signal('');
  sortDir = signal<'asc' | 'desc'>('asc');
  currentPage = signal(1);

  visibleColumns = computed(() =>
    (this.config?.columns ?? []).filter(c => c.visible !== false)
  );

  private filteredData = computed(() => {
    let items = this.data ?? [];
    const term = this.searchTerm().toLowerCase();

    // بحث client-side
    if (term) {
      items = items.filter(row =>
        this.visibleColumns().some(col => {
          const val = row[col.field];
          return val !== null && val !== undefined && String(val).toLowerCase().includes(term);
        })
      );
    }

    // ترتيب client-side
    const sf = this.sortField();
    if (sf && !this.config.serverSidePaging) {
      const dir = this.sortDir();
      items = [...items].sort((a, b) => {
        const aVal = a[sf] as any;
        const bVal = b[sf] as any;
        const cmp = aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
        return dir === 'desc' ? -cmp : cmp;
      });
    }

    return items;
  });

  totalPages = computed(() => {
    if (this.config?.serverSidePaging && this.pagination) {
      return this.pagination.totalPages ?? 1;
    }
    const pageSize = this.config?.pagination?.pageSize ?? 20;
    return Math.max(1, Math.ceil(this.filteredData().length / pageSize));
  });

  pagedData = computed(() => {
    if (this.config?.serverSidePaging) {
      return this.filteredData();
    }
    if (!this.config?.pagination?.enabled) {
      const max = this.config?.maxRows;
      return max ? this.filteredData().slice(0, max) : this.filteredData();
    }

    const pageSize = this.config.pagination.pageSize ?? 20;
    const start = (this.currentPage() - 1) * pageSize;
    return this.filteredData().slice(start, start + pageSize);
  });

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data']) {
      // إذا تغيّرت البيانات، ارجع للصفحة الأولى (client-side فقط)
      if (!this.config?.serverSidePaging) {
        this.currentPage.set(1);
      }
    }
  }

  onSearch(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
    this.currentPage.set(1);
  }

  onSort(col: TableColumnConfig): void {
    if (col.sortable === false || !this.config.sortable) return;

    if (this.sortField() === col.field) {
      this.sortDir.update(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      this.sortField.set(col.field);
      this.sortDir.set('asc');
    }

    this.sortChange.emit({ field: this.sortField(), direction: this.sortDir() });
  }

  goToPage(page: number): void {
    this.currentPage.set(page);
    this.pageChange.emit(page);
  }

  formatCell(value: unknown, col: TableColumnConfig): string {
    if (col.type === 'boolean') {
      return value ? '✓' : '✗';
    }
    return this.formatService.format(value, col.format);
  }

  getCellColor(row: Record<string, unknown>, col: TableColumnConfig): string | undefined {
    if (!col.colorRules?.length) return undefined;
    const val = Number(row[col.field]);
    if (isNaN(val)) return undefined;

    for (const rule of col.colorRules) {
      switch (rule.operator) {
        case 'gt':  if (val > rule.value)  return rule.color; break;
        case 'lt':  if (val < rule.value)  return rule.color; break;
        case 'gte': if (val >= rule.value) return rule.color; break;
        case 'lte': if (val <= rule.value) return rule.color; break;
        case 'eq':  if (val === rule.value) return rule.color; break;
      }
    }
    return undefined;
  }
}
