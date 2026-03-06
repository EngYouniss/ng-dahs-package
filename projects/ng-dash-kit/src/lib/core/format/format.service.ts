// core/format/format.service.ts

import { Injectable } from '@angular/core';
import {
    FormatConfig,
    NumberFormat,
    CurrencyFormat,
    DateFormat,
    PercentFormat,
    CustomFormat
} from '../../schema/format';

export type CustomFormatterFn = (value: unknown, params?: Record<string, unknown>) => string;

@Injectable({ providedIn: 'root' })
export class FormatService {
    private customFormatters = new Map<string, CustomFormatterFn>();

    registerCustomFormatter(name: string, fn: CustomFormatterFn): void {
        this.customFormatters.set(name, fn);
    }

    format(value: unknown, config?: FormatConfig): string {
        if (value === null || value === undefined) return '—';
        if (!config) return String(value);

        switch (config.type) {
            case 'number': return this.formatNumber(value, config);
            case 'currency': return this.formatCurrency(value, config);
            case 'date': return this.formatDate(value, config);
            case 'percent': return this.formatPercent(value, config);
            case 'custom': return this.formatCustom(value, config);
            default: return String(value);
        }
    }

    private formatNumber(value: unknown, config: NumberFormat): string {
        const num = Number(value);
        if (isNaN(num)) return String(value);
        const locale = config.locale ?? 'en';

        if (config.compact) {
            return new Intl.NumberFormat(locale, {
                notation: 'compact',
                maximumFractionDigits: config.decimals ?? 1,
            }).format(num);
        }

        return new Intl.NumberFormat(locale, {
            minimumFractionDigits: config.decimals ?? 0,
            maximumFractionDigits: config.decimals ?? 0,
            useGrouping: config.thousandSeparator !== false,
        }).format(num);
    }

    private formatCurrency(value: unknown, config: CurrencyFormat): string {
        const num = Number(value);
        if (isNaN(num)) return String(value);

        return new Intl.NumberFormat(config.locale ?? 'en', {
            style: 'currency',
            currency: config.currency,
            minimumFractionDigits: config.decimals ?? 2,
            maximumFractionDigits: config.decimals ?? 2,
        }).format(num);
    }

    private formatDate(value: unknown, config: DateFormat): string {
        const date = value instanceof Date ? value : new Date(String(value));
        if (isNaN(date.getTime())) return String(value);

        // تحويل pattern إلى Intl options
        const options = this.datePatternToOptions(config.pattern);
        return new Intl.DateTimeFormat(config.locale ?? 'en', options).format(date);
    }

    private formatPercent(value: unknown, config: PercentFormat): string {
        let num = Number(value);
        if (isNaN(num)) return String(value);

        // إذا القيمة 0.15 ونريد عرضها كـ 15%
        if (config.multiply !== false && Math.abs(num) <= 1) {
            num = num * 100;
        }

        return `${num.toFixed(config.decimals ?? 0)}%`;
    }

    private formatCustom(value: unknown, config: CustomFormat): string {
        const formatter = this.customFormatters.get(config.name);
        return formatter ? formatter(value, config.params) : String(value);
    }

    private datePatternToOptions(pattern: string): Intl.DateTimeFormatOptions {
        const opts: Intl.DateTimeFormatOptions = {};

        if (pattern.includes('yyyy')) opts.year = 'numeric';
        else if (pattern.includes('yy')) opts.year = '2-digit';

        if (pattern.includes('MMMM')) opts.month = 'long';
        else if (pattern.includes('MMM')) opts.month = 'short';
        else if (pattern.includes('MM')) opts.month = '2-digit';

        if (pattern.includes('dd')) opts.day = '2-digit';
        else if (pattern.includes('d')) opts.day = 'numeric';

        if (pattern.includes('HH') || pattern.includes('hh')) {
            opts.hour = '2-digit';
            opts.minute = '2-digit';
        }

        if (pattern.includes('ss')) opts.second = '2-digit';

        return opts;
    }
}