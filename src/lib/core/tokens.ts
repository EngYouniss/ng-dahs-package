// core/tokens.ts

import { InjectionToken } from '@angular/core';
import { DashboardConfig } from '../schema';

/** توفير الـ config */
export const DASHBOARD_CONFIG = new InjectionToken<DashboardConfig>('DASHBOARD_CONFIG');

/** Base URL للـ API — يُستخدم كـ prefix لـ REST / DQuery endpoints */
export const DASHBOARD_API_BASE_URL = new InjectionToken<string>('DASHBOARD_API_BASE_URL');

/** دالة لإضافة headers (مثل Authorization) */
export const DASHBOARD_HTTP_INTERCEPTOR = new InjectionToken<DashboardHttpInterceptorFn>(
  'DASHBOARD_HTTP_INTERCEPTOR'
);

export type DashboardHttpInterceptorFn = (headers: Record<string, string>) => Record<string, string>;
