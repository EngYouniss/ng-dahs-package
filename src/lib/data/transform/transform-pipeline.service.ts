// data/transform/transform-pipeline.service.ts

import { Injectable } from '@angular/core';
import { TransformConfig } from '../../schema/transform';

@Injectable()
export class TransformPipeline {
  execute(data: Record<string, unknown>[], transforms: TransformConfig[]): Record<string, unknown>[] {
    let result = [...data];
    for (const t of transforms) {
      result = this.applyTransform(result, t);
    }
    return result;
  }

  private applyTransform(data: Record<string, unknown>[], t: TransformConfig): Record<string, unknown>[] {
    switch (t.type) {
      case 'filter':   return this.applyFilter(data, t);
      case 'sort':     return this.applySort(data, t);
      case 'limit':    return this.applyLimit(data, t);
      case 'groupBy':  return this.applyGroupBy(data, t);
      case 'rename':   return this.applyRename(data, t);
      case 'pick':     return this.applyPick(data, t);
      case 'computed': return this.applyComputed(data, t);
      default:         return data;
    }
  }

  private applyFilter(data: Record<string, unknown>[], t: any): Record<string, unknown>[] {
    return data.filter(item => {
      const val = item[t.field];
      switch (t.operator) {
        case 'eq':       return val === t.value;
        case 'neq':      return val !== t.value;
        case 'gt':       return (val as number) > t.value;
        case 'gte':      return (val as number) >= t.value;
        case 'lt':       return (val as number) < t.value;
        case 'lte':      return (val as number) <= t.value;
        case 'in':       return Array.isArray(t.value) && t.value.includes(val);
        case 'contains': return String(val).toLowerCase().includes(String(t.value).toLowerCase());
        default:         return true;
      }
    });
  }

  private applySort(data: Record<string, unknown>[], t: any): Record<string, unknown>[] {
    return [...data].sort((a, b) => {
      const aVal = a[t.field] as any;
      const bVal = b[t.field] as any;
      const cmp = aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
      return t.direction === 'desc' ? -cmp : cmp;
    });
  }

  private applyLimit(data: Record<string, unknown>[], t: any): Record<string, unknown>[] {
    const offset = t.offset ?? 0;
    return data.slice(offset, offset + t.count);
  }

  private applyGroupBy(data: Record<string, unknown>[], t: any): Record<string, unknown>[] {
    const groups = new Map<unknown, Record<string, unknown>[]>();
    for (const item of data) {
      const key = item[t.field];
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key)!.push(item);
    }

    return Array.from(groups.entries()).map(([key, items]) => {
      const result: Record<string, unknown> = { [t.field]: key };
      for (const agg of t.aggregates) {
        result[agg.alias] = this.aggregate(items, agg);
      }
      return result;
    });
  }

  private aggregate(items: Record<string, unknown>[], agg: any): unknown {
    switch (agg.fn) {
      case 'count': return items.length;
      case 'sum':   return items.reduce((s, i) => s + Number(i[agg.field] ?? 0), 0);
      case 'avg':   return items.length ? items.reduce((s, i) => s + Number(i[agg.field] ?? 0), 0) / items.length : 0;
      case 'min':   return Math.min(...items.map(i => Number(i[agg.field] ?? Infinity)));
      case 'max':   return Math.max(...items.map(i => Number(i[agg.field] ?? -Infinity)));
      default:      return null;
    }
  }

  private applyRename(data: Record<string, unknown>[], t: any): Record<string, unknown>[] {
    return data.map(item => {
      const result: Record<string, unknown> = { ...item };
      for (const [oldKey, newKey] of Object.entries(t.mapping)) {
        if (oldKey in result) {
          result[newKey as string] = result[oldKey];
          delete result[oldKey];
        }
      }
      return result;
    });
  }

  private applyPick(data: Record<string, unknown>[], t: any): Record<string, unknown>[] {
    return data.map(item => {
      const result: Record<string, unknown> = {};
      for (const field of t.fields) {
        if (field in item) result[field] = item[field];
      }
      return result;
    });
  }

  private applyComputed(data: Record<string, unknown>[], t: any): Record<string, unknown>[] {
    return data.map(item => {
      const result = { ...item };
      try {
        // تعبير بسيط وآمن — فقط عمليات حسابية على حقول موجودة
        result[t.alias] = this.evaluateSimpleExpression(t.expression, item);
      } catch {
        result[t.alias] = null;
      }
      return result;
    });
  }

  private evaluateSimpleExpression(expr: string, item: Record<string, unknown>): unknown {
    // استبدال أسماء الحقول بالقيم
    let resolved = expr;
    for (const [key, val] of Object.entries(item)) {
      resolved = resolved.replace(new RegExp(`\\b${key}\\b`, 'g'), String(Number(val) || 0));
    }
    // تقييم حسابي فقط (أرقام وعمليات)
    if (!/^[\d\s+\-*/().]+$/.test(resolved)) return null;
    return Function(`"use strict"; return (${resolved})`)();
  }
}
