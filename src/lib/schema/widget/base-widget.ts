// schema/widget/base-widget.ts

import { GridPosition } from '../layout';
import { WidgetInteraction, SimpleExpression } from '../interaction';

export interface BaseWidgetConfig {
  id: string;
  kind: string;
  title?: string;
  subtitle?: string;
  position: GridPosition;

  /** اسم مصدر البيانات */
  dataSource?: string;

  /** عند تغيّر أي من هذه المتغيرات، يُعاد تحميل الـ widget */
  refreshOn?: string[];

  /** هل الويجت مرئي */
  visible?: boolean;

  /** شرط إظهار الويجت */
  visibleWhen?: SimpleExpression;

  /** تفاعلات */
  interactions?: WidgetInteraction[];

  /** تنسيقات مرئية */
  styles?: WidgetStyleConfig;

  /** ملاحظة أو تعليق (لا يُعرض — فقط للتوثيق) */
  note?: string;
}

export interface WidgetStyleConfig {
  backgroundColor?: string;
  borderColor?: string;
  borderRadius?: number;
  padding?: number;
  headerVisible?: boolean;
  customClass?: string;
  height?: string;       // "auto" | "300px" | "100%"
  overflow?: 'visible' | 'hidden' | 'auto';
}
