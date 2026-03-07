// adapters/echarts/chart-adapters/chart-adapter.interface.ts

import { ChartWidgetConfig } from '../../../schema/widget/chart-widget';
import { ThemeConfig } from '../../../schema/theme';

export interface ChartAdapter {
  /** نوع الرسم الذي يدعمه هذا الـ adapter */
  readonly type: string;

  /**
   * تحويل الـ config + data إلى ECharts option.
   * هنا يحدث السحر: الكونفقريشن الدلالي ← خيارات ECharts.
   */
  buildOption(
    config: ChartWidgetConfig,
    data: Record<string, unknown>[],
    theme?: ThemeConfig
  ): Record<string, unknown>;
}
