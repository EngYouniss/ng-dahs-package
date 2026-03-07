// schema/transform.ts

/**
 * تحويلات client-side تُطبَّق على مصفوفة البيانات بعد جلبها.
 * تُنفَّذ بالترتيب (pipeline).
 */
export type TransformConfig =
  | FilterTransform
  | SortTransform
  | LimitTransform
  | GroupByTransform
  | RenameTransform
  | PickTransform
  | ComputedTransform;

export interface FilterTransform {
  type: 'filter';
  field: string;
  operator: 'eq' | 'neq' | 'gt' | 'gte' | 'lt' | 'lte' | 'in' | 'contains';
  value: unknown;
}

export interface SortTransform {
  type: 'sort';
  field: string;
  direction: 'asc' | 'desc';
}

export interface LimitTransform {
  type: 'limit';
  count: number;
  offset?: number;
}

export interface GroupByTransform {
  type: 'groupBy';
  field: string;
  aggregates: AggregateConfig[];
}

export interface AggregateConfig {
  fn: 'count' | 'sum' | 'avg' | 'min' | 'max';
  field?: string; // اختياري في count
  alias: string;
}

export interface RenameTransform {
  type: 'rename';
  mapping: Record<string, string>; // oldKey → newKey
}

export interface PickTransform {
  type: 'pick';
  fields: string[];
}

export interface ComputedTransform {
  type: 'computed';
  alias: string;
  expression: string; // تعبير بسيط مثل "price * quantity"
}
