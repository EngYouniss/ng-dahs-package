// data/cache/data-cache.service.ts

import { Injectable } from '@angular/core';

interface CacheEntry {
  data: Record<string, unknown>[];
  expiresAt: number;
  pagination?: any;
}

@Injectable()
export class DataCacheService {
  private store = new Map<string, CacheEntry>();

  get(key: string): { data: Record<string, unknown>[]; pagination?: any } | null {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return null;
    }
    return { data: entry.data, pagination: entry.pagination };
  }

  set(key: string, data: Record<string, unknown>[], ttlMs: number, pagination?: any): void {
    if (ttlMs <= 0) return;
    this.store.set(key, {
      data,
      pagination,
      expiresAt: Date.now() + ttlMs,
    });
  }

  invalidate(key: string): void {
    this.store.delete(key);
  }

  invalidateAll(): void {
    this.store.clear();
  }
}
