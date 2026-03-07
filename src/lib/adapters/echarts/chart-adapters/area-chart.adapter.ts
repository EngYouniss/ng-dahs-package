// adapters/echarts/chart-adapters/area-chart.adapter.ts

import { ChartAdapter } from './chart-adapter.interface';
import { ChartWidgetConfig } from '../../../schema/widget/chart-widget';
import { ThemeConfig } from '../../../schema/theme';

export class AreaChartAdapter implements ChartAdapter {
  readonly type = 'area';

  buildOption(
    config: ChartWidgetConfig,
    data: Record<string, unknown>[],
    theme?: ThemeConfig
  ): Record<string, unknown> {
    const { mapping, options, series: overrides } = config;
    const categoryData = data.map(d => d[mapping.x!]);
    const opacity = options?.areaOpacity ?? 0.3;

    const yFields = overrides?.length
      ? overrides.map(s => ({ field: s.field, name: s.name ?? s.field, color: s.color }))
      : (Array.isArray(mapping.y) ? mapping.y : [mapping.y!]).map(f => ({ field: f, name: f, color: undefined as string | undefined }));

    const seriesArr = yFields.map(fd => ({
      type: 'line',
      name: fd.name,
      data: data.map(d => d[fd.field]),
      smooth: options?.smooth ?? false,
      areaStyle: { opacity },
      stack: options?.stacked ? 'total' : undefined,
      itemStyle: fd.color ? { color: fd.color } : undefined,
      label: options?.showLabel ? { show: true } : undefined,
    }));

    return {
      tooltip: options?.showTooltip !== false ? { trigger: 'axis' } : undefined,
      legend: options?.showLegend !== false ? { show: true } : { show: false },
      grid: { containLabel: true },
      xAxis: { type: 'category', data: categoryData, boundaryGap: false },
      yAxis: { type: 'value' },
      series: seriesArr,
      ...(options?.showDataZoom ? {
        dataZoom: [{ type: 'slider' }, { type: 'inside' }]
      } : {}),
    };
  }
}
