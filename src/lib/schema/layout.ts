// schema/layout.ts

export interface LayoutConfig {
  type: 'grid';

  /** عدد الأعمدة (عادةً 12 أو 24) */
  columns: number;

  /** ارتفاع كل صف بالبكسل */
  rowHeight?: number;

  /** المسافة بين الويجتس بالبكسل */
  gap?: number;

  /** عدد الأعمدة لكل breakpoint */
  responsive?: {
    lg?: number;   // >= 1200px
    md?: number;   // >= 992px
    sm?: number;   // >= 768px
    xs?: number;   // < 768px
  };
}

export interface GridPosition {
  /** عمود البداية (0-based) */
  x: number;

  /** صف البداية (0-based) */
  y: number;

  /** عدد الأعمدة التي يشغلها */
  w: number;

  /** عدد الصفوف التي يشغلها */
  h: number;

  minW?: number;
  minH?: number;
  maxW?: number;
  maxH?: number;
}
