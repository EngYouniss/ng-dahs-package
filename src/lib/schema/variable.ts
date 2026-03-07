// schema/variable.ts

export interface DashboardVariable {
  type: VariableType;

  /** القيمة الحالية */
  value: unknown;

  /** القيمة الافتراضية عند reset */
  defaultValue?: unknown;

  /** هل يتم مزامنة القيمة مع URL query params؟ */
  syncToUrl?: boolean;

  /** هل يتم حفظها في localStorage؟ */
  persist?: boolean;

  /** اسم الـ query param إذا كان مختلفًا عن اسم المتغير */
  urlKey?: string;

  /** وصف (مفيد للتوثيق أو الـ editor لاحقًا) */
  label?: string;
}

export type VariableType =
  | 'string'
  | 'number'
  | 'boolean'
  | 'date'
  | 'dateRange'
  | 'stringArray'
  | 'numberArray';
