// theming/theme-engine.service.ts

import { Injectable, Inject, signal, computed } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { ThemeConfig } from '../schema/theme';
import { EChartsFactory } from '../adapters/echarts/echarts-factory.service';
import { EChartsThemeBridge } from '../adapters/echarts/echarts-theme-bridge.service';

@Injectable()
export class ThemeEngine {
  private _config = signal<ThemeConfig>({ mode: 'light' });

  readonly mode = computed(() => {
    const config = this._config();
    if (config.mode === 'auto') {
      return this.prefersDark() ? 'dark' : 'light';
    }
    return config.mode;
  });

  readonly config = this._config.asReadonly();

  constructor(
    @Inject(DOCUMENT) private document: Document,
    private echartsFactory: EChartsFactory,
    private echartsThemeBridge: EChartsThemeBridge
  ) {}

  apply(config: ThemeConfig): void {
    this._config.set(config);
    this.applyCssVariables(config);
    this.registerEChartsTheme(config);
  }

  getEChartsThemeName(): string {
    return 'dashboard-theme';
  }

  private applyCssVariables(config: ThemeConfig): void {
    const root = this.document.documentElement;
    const isDark = this.mode() === 'dark';

    const defaults = isDark ? DARK_DEFAULTS : LIGHT_DEFAULTS;
    const colors = { ...defaults, ...config.colors };

    // ألوان أساسية
    root.style.setProperty('--dash-primary', colors.primary!);
    root.style.setProperty('--dash-secondary', colors.secondary!);
    root.style.setProperty('--dash-success', colors.success!);
    root.style.setProperty('--dash-warning', colors.warning!);
    root.style.setProperty('--dash-danger', colors.danger!);
    root.style.setProperty('--dash-info', colors.info!);
    root.style.setProperty('--dash-background', colors.background!);
    root.style.setProperty('--dash-surface', colors.surface!);
    root.style.setProperty('--dash-text-primary', colors.textPrimary!);
    root.style.setProperty('--dash-text-secondary', colors.textSecondary!);
    root.style.setProperty('--dash-border', colors.border!);

    // خطوط
    if (config.typography) {
      if (config.typography.fontFamily)
        root.style.setProperty('--dash-font-family', config.typography.fontFamily);
      if (config.typography.baseFontSize)
        root.style.setProperty('--dash-font-size', `${config.typography.baseFontSize}px`);
      if (config.typography.titleFontSize)
        root.style.setProperty('--dash-title-size', `${config.typography.titleFontSize}px`);
    }

    // بطاقة الويجت
    if (config.widgetCard) {
      const wc = config.widgetCard;
      if (wc.borderRadius !== undefined)
        root.style.setProperty('--dash-card-radius', `${wc.borderRadius}px`);
      if (wc.shadow)
        root.style.setProperty('--dash-card-shadow', wc.shadow);
      if (wc.padding !== undefined)
        root.style.setProperty('--dash-card-padding', `${wc.padding}px`);
    }

    // متغيرات CSS مخصصة
    if (config.customVars) {
      for (const [key, val] of Object.entries(config.customVars)) {
        root.style.setProperty(key.startsWith('--') ? key : `--${key}`, val);
      }
    }
  }

  private registerEChartsTheme(config: ThemeConfig): void {
    const themeObj = this.echartsThemeBridge.buildEChartsTheme(config);
    this.echartsFactory.registerTheme('dashboard-theme', themeObj);
  }

  private prefersDark(): boolean {
    return this.document.defaultView?.matchMedia?.('(prefers-color-scheme: dark)')?.matches ?? false;
  }
}

const LIGHT_DEFAULTS = {
  primary: '#1890ff',
  secondary: '#722ed1',
  success: '#52c41a',
  warning: '#faad14',
  danger: '#ff4d4f',
  info: '#13c2c2',
  background: '#F0F2F5',
  surface: '#FFFFFF',
  textPrimary: '#1F1F1F',
  textSecondary: '#8C8C8C',
  border: '#D9D9D9',
};

const DARK_DEFAULTS = {
  primary: '#177ddc',
  secondary: '#9254de',
  success: '#49aa19',
  warning: '#d89614',
  danger: '#d32029',
  info: '#13a8a8',
  background: '#141414',
  surface: '#1F1F1F',
  textPrimary: '#E0E0E0',
  textSecondary: '#8C8C8C',
  border: '#434343',
};
