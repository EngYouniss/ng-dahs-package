// adapters/echarts/echarts-theme-bridge.service.ts

import { Injectable } from '@angular/core';
import { ThemeConfig } from '../../schema/theme';

/**
 * يُحوّل ThemeConfig إلى ECharts Theme object.
 */
@Injectable({ providedIn: 'root' })
export class EChartsThemeBridge {
  buildEChartsTheme(config: ThemeConfig): Record<string, unknown> {
    const isDark = config.mode === 'dark';

    const textColor = config.colors?.textPrimary ?? (isDark ? '#E0E0E0' : '#333333');
    const bgColor = config.colors?.background ?? (isDark ? '#1E1E1E' : '#FFFFFF');
    const borderColor = config.colors?.border ?? (isDark ? '#444444' : '#CCCCCC');
    const palette = config.chartPalette ?? [
      '#5470c6', '#91cc75', '#fac858', '#ee6666', '#73c0de',
      '#3ba272', '#fc8452', '#9a60b4', '#ea7ccc'
    ];

    return {
      color: palette,
      backgroundColor: 'transparent',

      textStyle: {
        fontFamily: config.typography?.fontFamily ?? 'sans-serif',
        fontSize: config.typography?.baseFontSize ?? 12,
        color: textColor,
      },

      title: {
        textStyle: {
          fontSize: config.typography?.titleFontSize ?? 18,
          color: textColor,
        },
        subtextStyle: {
          fontSize: config.typography?.subtitleFontSize ?? 14,
          color: config.colors?.textSecondary ?? (isDark ? '#999' : '#666'),
        },
      },

      legend: {
        textStyle: { color: textColor },
      },

      tooltip: {
        backgroundColor: isDark ? '#333' : '#FFF',
        borderColor,
        textStyle: { color: textColor },
      },

      xAxis: {
        axisLine: { lineStyle: { color: borderColor } },
        axisTick: { lineStyle: { color: borderColor } },
        axisLabel: { color: textColor },
        splitLine: { lineStyle: { color: isDark ? '#333' : '#EEE' } },
      },

      yAxis: {
        axisLine: { lineStyle: { color: borderColor } },
        axisTick: { lineStyle: { color: borderColor } },
        axisLabel: { color: textColor },
        splitLine: { lineStyle: { color: isDark ? '#333' : '#EEE' } },
      },

      categoryAxis: {
        axisLine: { lineStyle: { color: borderColor } },
        axisLabel: { color: textColor },
      },

      valueAxis: {
        axisLine: { lineStyle: { color: borderColor } },
        axisLabel: { color: textColor },
        splitLine: { lineStyle: { color: isDark ? '#333' : '#EEE' } },
      },
    };
  }
}
