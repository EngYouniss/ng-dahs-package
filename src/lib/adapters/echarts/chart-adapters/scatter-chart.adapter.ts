// adapters/echarts/chart-adapters/scatter-chart.adapter.ts

import { ChartAdapter } from './chart-adapter.interface';
import { ChartWidgetConfig } from '../../../schema/widget/chart-widget';
import { ThemeConfig } from '../../../schema/theme';

export class ScatterChartAdapter implements ChartAdapter {
  readonly type = 'scatter';

  buildOption(
    config: ChartWidgetConfig,
    data: Record<string, unknown>[],
    theme?: ThemeConfig
  ): Record<string, unknown> {
    const { mapping, options } = config;

    const seriesData = data.map(d => {
      const point: unknown[] = [d[mapping.x!], d[mapping.y as string]];
      if (mapping.size) point.push(d[mapping.size]);
      return point;
    });

    const hasBubble = !!mapping.size;

    return {
      tooltip: options?.showTooltip !== false ? {
        trigger: 'item',
        formatter: (params: any) => {
          const d = params.data;
          return `${mapping.x}: ${d[0]}<br/>${mapping.y}: ${d[1]}${
            hasBubble ? `<br/>${mapping.size}: ${d[2]}` : ''
          }`;
        }
      } : undefined,

      legend: options?.showLegend ? { show: true } : { show: false },

      grid: { containLabel: true },

      xAxis: { type: 'value', name: mapping.x },
      yAxis: { type: 'value', name: mapping.y as string },

      series: [{
        type: 'scatter',
        data: seriesData,
        symbolSize: hasBubble
          ? (val: number[]) => Math.sqrt(val[2]) * 3
          : 10,
        label: options?.showLabel ? { show: true, position: 'top' } : undefined,
      }],

      ...(options?.showDataZoom ? {
        dataZoom: [
          { type: 'slider', xAxisIndex: 0 },
          { type: 'slider', yAxisIndex: 0 },
          { type: 'inside' },
        ]
      } : {}),
    };
  }
}
