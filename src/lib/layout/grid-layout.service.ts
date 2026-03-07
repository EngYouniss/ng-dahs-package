// layout/grid-layout.service.ts

import { Injectable, signal, computed } from '@angular/core';
import { LayoutConfig, GridPosition } from '../schema/layout';

export interface ComputedCellStyle {
  gridColumn: string;
  gridRow: string;
  minWidth?: string;
  minHeight?: string;
}

@Injectable()
export class GridLayoutService {
  private _layout = signal<LayoutConfig>({
    type: 'grid',
    columns: 12,
    rowHeight: 80,
    gap: 16,
  });

  private _containerWidth = signal(1200);

  readonly columns = computed(() => {
    const layout = this._layout();
    const width = this._containerWidth();

    if (!layout.responsive) return layout.columns;

    if (width >= 1200 && layout.responsive.lg) return layout.responsive.lg;
    if (width >= 992  && layout.responsive.md) return layout.responsive.md;
    if (width >= 768  && layout.responsive.sm) return layout.responsive.sm;
    if (layout.responsive.xs) return layout.responsive.xs;

    return layout.columns;
  });

  readonly gridStyle = computed(() => {
    const layout = this._layout();
    const cols = this.columns();
    return {
      display: 'grid',
      gridTemplateColumns: `repeat(${cols}, 1fr)`,
      gridAutoRows: `${layout.rowHeight ?? 80}px`,
      gap: `${layout.gap ?? 16}px`,
      padding: `${layout.gap ?? 16}px`,
    };
  });

  init(layout: LayoutConfig): void {
    this._layout.set(layout);
  }

  updateContainerWidth(width: number): void {
    this._containerWidth.set(width);
  }

  /**
   * حساب CSS Grid placement لويجت واحد.
   */
  computeCellStyle(position: GridPosition): ComputedCellStyle {
    const colStart = position.x + 1; // CSS grid is 1-based
    const colEnd = colStart + position.w;
    const rowStart = position.y + 1;
    const rowEnd = rowStart + position.h;

    return {
      gridColumn: `${colStart} / ${colEnd}`,
      gridRow: `${rowStart} / ${rowEnd}`,
    };
  }
}
