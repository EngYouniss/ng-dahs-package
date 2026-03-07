// schema/widget/text-widget.ts

import { BaseWidgetConfig } from './base-widget';

export interface TextWidgetConfig extends BaseWidgetConfig {
  kind: 'text';

  /** المحتوى النصي (يدعم interpolation بسيط: {{variableName}}) */
  content: string;

  /** حجم الخط */
  fontSize?: number;

  /** محاذاة */
  textAlign?: 'left' | 'center' | 'right';

  /** لون النص */
  textColor?: string;

  /** هل المحتوى HTML؟ (يتم sanitize تلقائيًا) */
  isHtml?: boolean;
}
