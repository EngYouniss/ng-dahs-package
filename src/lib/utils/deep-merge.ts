// utils/deep-merge.ts

export function deepMerge<T extends Record<string, any>>(target: T, ...sources: Partial<T>[]): T {
  const result = { ...target };

  for (const source of sources) {
    if (!source) continue;
    for (const key of Object.keys(source) as (keyof T)[]) {
      const sourceVal = source[key];
      const targetVal = result[key];

      if (isPlainObject(sourceVal) && isPlainObject(targetVal)) {
        (result as any)[key] = deepMerge(targetVal as any, sourceVal as any);
      } else if (Array.isArray(sourceVal)) {
        (result as any)[key] = [...sourceVal];
      } else if (sourceVal !== undefined) {
        (result as any)[key] = sourceVal;
      }
    }
  }

  return result;
}

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val) && !(val instanceof Date);
}
