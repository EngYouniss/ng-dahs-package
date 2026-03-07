// utils/safe-access.ts

/**
 * الوصول الآمن لخاصية متداخلة عبر مسار نصي.
 * safeAccess({ a: { b: { c: 42 } } }, 'a.b.c') → 42
 * safeAccess(obj, 'x.y.z') → undefined
 */
export function safeAccess(obj: unknown, path: string): unknown {
  if (!obj || !path) return undefined;

  const keys = path.split('.');
  let current: any = obj;

  for (const key of keys) {
    if (current === null || current === undefined) return undefined;

    // دعم الوصول إلى مصفوفة: "items.0.name"
    if (Array.isArray(current) && /^\d+$/.test(key)) {
      current = current[parseInt(key, 10)];
    } else {
      current = current[key];
    }
  }

  return current;
}

/**
 * تعيين قيمة في كائن متداخل عبر مسار نصي.
 */
export function safeSet(obj: Record<string, any>, path: string, value: unknown): void {
  const keys = path.split('.');
  let current = obj;

  for (let i = 0; i < keys.length - 1; i++) {
    const key = keys[i];
    if (!(key in current) || typeof current[key] !== 'object') {
      current[key] = {};
    }
    current = current[key];
  }

  current[keys[keys.length - 1]] = value;
}
