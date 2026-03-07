// schema/format.ts

export type FormatConfig =
  | NumberFormat
  | CurrencyFormat
  | DateFormat
  | PercentFormat
  | CustomFormat;

export interface NumberFormat {
  type: 'number';
  decimals?: number;
  compact?: boolean;     // مثلاً: 1.5K بدل 1500
  thousandSeparator?: boolean;
  locale?: string;
}

export interface CurrencyFormat {
  type: 'currency';
  currency: string;      // "USD" | "IQD" | "SAR"
  decimals?: number;
  locale?: string;
}

export interface DateFormat {
  type: 'date';
  pattern: string;       // "yyyy-MM-dd" | "dd/MM/yyyy" | …
  locale?: string;
}

export interface PercentFormat {
  type: 'percent';
  decimals?: number;
  multiply?: boolean;    // هل القيمة 0.15 تعني 15%؟
}

export interface CustomFormat {
  type: 'custom';
  /** اسم مسجَّل في FormatRegistry */
  name: string;
  params?: Record<string, unknown>;
}
