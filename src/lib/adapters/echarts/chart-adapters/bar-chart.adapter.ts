// adapters/echarts/chart-adapters/bar-chart.adapter.ts

import { ChartAdapter } from './chart-adapter.interface';
import { ChartWidgetConfig } from '../../../schema/widget/chart-widget';
import { ThemeConfig } from '../../../schema/theme';

export class BarChartAdapter implements ChartAdapter {
  readonly type = 'bar';

  buildOption(
    config: ChartWidgetConfig,
    data: Record<string, unknown>[],
    theme?: ThemeConfig
  ): Record<string, unknown> {
    const { mapping, options, series: seriesOverrides } = config;
    const horizontal = options?.horizontal ?? false;

    // استخراج بيانات المحور الأفقي
    const categoryData = data.map(d => d[mapping.x!]);

    // بناء السلاسل
    const yFields = this.resolveYFields(mapping, seriesOverrides);
    const seriesArr = yFields.map((fieldDef, idx) => ({
      type: 'bar',
      name: fieldDef.name ?? fieldDef.field,
      data: data.map(d => d[fieldDef.field]),
      stack: options?.stacked ? 'total' : undefined,
      itemStyle: fieldDef.color ? { color: fieldDef.color } : undefined,
      yAxisIndex: fieldDef.yAxisIndex ?? 0,
      label: options?.showLabel ? { show: true, position: 'top' } : undefined,
    }));

    const option: Record<string, unknown> = {
      tooltip: options?.showTooltip !== false ? { trigger: 'axis' } : undefined,
      legend: options?.showLegend !== false ? {
        show: true,
        ...(options?.legendPosition ? { [this.legendPositionKey(options.legendPosition)]: 'auto' } : {})
      } : { show: false },
      grid: { containLabel: true },
      [horizontal ? 'yAxis' : 'xAxis']: { type: 'category', data: categoryData },
      [horizontal ? 'xAxis' : 'yAxis']: { type: 'value' },
      series: seriesArr,
      animationDuration: options?.animationDuration ?? 500,
    };

    if (options?.showDataZoom) {
      option['dataZoom'] = [{ type: 'slider' }, { type: 'inside' }];
    }

    return option;
  }

  private resolveYFields(
    mapping: ChartWidgetConfig['mapping'],
    overrides?: ChartWidgetConfig['series']
  ) {
    if (overrides?.length) {
      return overrides.map(s => ({
        field: s.field,
        name: s.name,
        color: s.color,
        yAxisIndex: s.yAxisIndex
      }));
    }
    const yArr = Array.isArray(mapping.y) ? mapping.y : [mapping.y!];
    return yArr.map(f => ({ field: f, name: f, color: undefined, yAxisIndex: 0 }));
  }

  private legendPositionKey(pos: string): string {
    return pos === 'top' || pos === 'bottom' ? pos : pos === 'left' ? 'left' : 'right';
  }
}
