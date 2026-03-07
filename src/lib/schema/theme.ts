// schema/theme.ts

export interface ThemeConfig {
  mode: 'light' | 'dark' | 'auto';

  /** ألوان أساسية */
  colors?: {
    primary?: string;
    secondary?: string;
    success?: string;
    warning?: string;
    danger?: string;
    info?: string;
    background?: string;
    surface?: string;
    textPrimary?: string;
    textSecondary?: string;
    border?: string;
  };

  /** لوحة ألوان الرسوم البيانية */
  chartPalette?: string[];

  /** إعدادات الخط */
  typography?: {
    fontFamily?: string;
    baseFontSize?: number;
    titleFontSize?: number;
    subtitleFontSize?: number;
  };

  /** إعدادات بطاقة الويجت */
  widgetCard?: {
    borderRadius?: number;
    shadow?: string;
    padding?: number;
    headerHeight?: number;
  };

  /** Custom CSS variables إضافية */
  customVars?: Record<string, string>;
}
