// adapters/echarts/chart-adapters/pie-chart.adapter.ts

import { ChartAdapter } from './chart-adapter.interface';
import { ChartWidgetConfig } from '../../../schema/widget/chart-widget';
import { ThemeConfig } from '../../../schema/theme';

export class PieChartAdapter implements ChartAdapter {
  readonly type = 'pie';

  buildOption(
    config: ChartWidgetConfig,
    data: Record<string, unknown>[],
    theme?: ThemeConfig
  ): Record<string, unknown> {
    const { mapping, options } = config;
    const isDonut = config.chartType === 'donut';

    const pieData = data.map(d => ({
      name: d[mapping.category ?? mapping.x ?? 'name'],
      value: d[mapping.value ?? mapping.y as string ?? 'value'],
    }));

    return {
      tooltip: options?.showTooltip !== false ? { trigger: 'item' } : undefined,
      legend: options?.showLegend !== false ? { show: true, orient: 'vertical', right: 10 } : { show: false },
      series: [{
        type: 'pie',
        radius: isDonut ? [options?.innerRadius ?? '40%', '70%'] : '70%',
        data: pieData,
        label: options?.showLabel !== false ? { show: true } : { show: false },
        startAngle: options?.startAngle,
      }],
    };
  }
}
