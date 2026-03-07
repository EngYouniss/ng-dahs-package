// utils/expression-evaluator.ts

import { SimpleExpression } from '../schema/interaction';
import { safeAccess } from './safe-access';

/**
 * تقييم تعبير شرطي بسيط (SimpleExpression).
 * يُستخدم في: visibleWhen، interaction conditions.
 */
export function evaluateExpression(
  expr: SimpleExpression,
  context: Record<string, unknown>
): boolean {
  const fieldValue = safeAccess(context, expr.field);

  switch (expr.operator) {
    case 'eq':
      return fieldValue === expr.value;
    case 'neq':
      return fieldValue !== expr.value;
    case 'gt':
      return Number(fieldValue) > Number(expr.value);
    case 'lt':
      return Number(fieldValue) < Number(expr.value);
    case 'in':
      return Array.isArray(expr.value) && expr.value.includes(fieldValue);
    case 'notNull':
      return fieldValue !== null && fieldValue !== undefined;
    case 'isNull':
      return fieldValue === null || fieldValue === undefined;
    default:
      return true;
  }
}

/**
 * استبدال المتغيرات في نص: "Hello {{name}}" → "Hello Ahmed"
 */
export function interpolateTemplate(
  template: string,
  variables: Record<string, unknown>
): string {
  return template.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, varName) => {
    const val = variables[varName];
    return val !== null && val !== undefined ? String(val) : '';
  });
}

/**
 * تقييم حسابي آمن — فقط أرقام وعمليات حسابية.
 */
export function safeEvaluateMath(
  expression: string,
  context: Record<string, unknown>
): number | null {
  let resolved = expression;

  // ترتيب المفاتيح من الأطول للأقصر لتجنب الاستبدال الجزئي
  const sortedKeys = Object.keys(context).sort((a, b) => b.length - a.length);

  for (const key of sortedKeys) {
    const val = Number(context[key]) || 0;
    resolved = resolved.replace(new RegExp(`\\b${escapeRegex(key)}\\b`, 'g'), String(val));
  }

  // فحص أمان: فقط أرقام وعمليات
  if (!/^[\d\s+\-*/().]+$/.test(resolved)) return null;

  try {
    return Function(`"use strict"; return (${resolved})`)() as number;
  } catch {
    return null;
  }
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
