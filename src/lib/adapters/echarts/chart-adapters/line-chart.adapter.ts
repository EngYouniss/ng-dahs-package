// adapters/echarts/chart-adapters/line-chart.adapter.ts

import { ChartAdapter } from './chart-adapter.interface';
import { ChartWidgetConfig } from '../../../schema/widget/chart-widget';
import { ThemeConfig } from '../../../schema/theme';

export class LineChartAdapter implements ChartAdapter {
  readonly type = 'line';

  buildOption(
    config: ChartWidgetConfig,
    data: Record<string, unknown>[],
    theme?: ThemeConfig
  ): Record<string, unknown> {
    const { mapping, options } = config;
    const categoryData = data.map(d => d[mapping.x!]);
    const yFields = Array.isArray(mapping.y) ? mapping.y : [mapping.y!];

    const seriesArr = yFields.map(field => ({
      type: 'line',
      name: field,
      data: data.map(d => d[field]),
      smooth: options?.smooth ?? false,
      areaStyle: config.chartType === 'area'
        ? { opacity: options?.areaOpacity ?? 0.3 }
        : undefined,
      label: options?.showLabel ? { show: true } : undefined,
    }));

    return {
      tooltip: options?.showTooltip !== false ? { trigger: 'axis' } : undefined,
      legend: options?.showLegend !== false ? { show: true } : { show: false },
      grid: { containLabel: true },
      xAxis: { type: 'category', data: categoryData },
      yAxis: { type: 'value' },
      series: seriesArr,
      ...(options?.showDataZoom ? {
        dataZoom: [{ type: 'slider' }, { type: 'inside' }]
      } : {}),
    };
  }
} 
