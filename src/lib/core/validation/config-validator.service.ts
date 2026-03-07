// core/validation/config-validator.service.ts

import { Injectable } from '@angular/core';
import {
  DashboardConfig,
  WidgetConfig,
  DataSourceConfig,
  ValidationResult,
  ValidationError,
  ValidationWarning
} from '../../schema';

@Injectable({ providedIn: 'root' })
export class ConfigValidator {
  validate(config: unknown): ValidationResult {
    const errors: ValidationError[] = [];
    const warnings: ValidationWarning[] = [];

    if (!config || typeof config !== 'object') {
      errors.push({ path: '', message: 'Config must be an object', code: 'INVALID_ROOT' });
      return { valid: false, errors, warnings };
    }

    const c = config as DashboardConfig;

    // === Root ===
    if (c.version !== 1) {
      errors.push({ path: 'version', message: 'version must be 1', code: 'INVALID_VERSION' });
    }
    if (!c.id || typeof c.id !== 'string') {
      errors.push({ path: 'id', message: 'id is required', code: 'REQUIRED_FIELD' });
    }
    if (!c.layout) {
      errors.push({ path: 'layout', message: 'layout is required', code: 'REQUIRED_FIELD' });
    } else {
      this.validateLayout(c.layout, errors, warnings);
    }
    if (!c.widgets || !Array.isArray(c.widgets) || c.widgets.length === 0) {
      errors.push({ path: 'widgets', message: 'At least one widget is required', code: 'EMPTY_WIDGETS' });
    }

    // === Widgets ===
    const widgetIds = new Set<string>();
    const dsNames = new Set(Object.keys(c.dataSources ?? {}));
    const varNames = new Set(Object.keys(c.variables ?? {}));

    c.widgets?.forEach((w, i) => {
      const path = `widgets[${i}]`;
      this.validateWidget(w, path, widgetIds, dsNames, varNames, errors, warnings);
    });

    // === DataSources ===
    if (c.dataSources) {
      for (const [name, ds] of Object.entries(c.dataSources)) {
        this.validateDataSource(name, ds, dsNames, errors, warnings);
      }
    }

    return { valid: errors.length === 0, errors, warnings };
  }

  private validateLayout(layout: any, errors: ValidationError[], warnings: ValidationWarning[]): void {
    if (layout.type !== 'grid') {
      errors.push({ path: 'layout.type', message: 'Only "grid" layout is supported', code: 'INVALID_LAYOUT_TYPE' });
    }
    if (!layout.columns || layout.columns < 1) {
      errors.push({ path: 'layout.columns', message: 'columns must be >= 1', code: 'INVALID_COLUMNS' });
    }
  }

  private validateWidget(
    w: WidgetConfig,
    path: string,
    widgetIds: Set<string>,
    dsNames: Set<string>,
    varNames: Set<string>,
    errors: ValidationError[],
    warnings: ValidationWarning[]
  ): void {
    if (!w.id) {
      errors.push({ path: `${path}.id`, message: 'Widget id is required', code: 'REQUIRED_FIELD' });
    } else if (widgetIds.has(w.id)) {
      errors.push({ path: `${path}.id`, message: `Duplicate widget id: "${w.id}"`, code: 'DUPLICATE_ID' });
    } else {
      widgetIds.add(w.id);
    }

    if (!w.kind) {
      errors.push({ path: `${path}.kind`, message: 'Widget kind is required', code: 'REQUIRED_FIELD' });
    }

    if (!w.position) {
      errors.push({ path: `${path}.position`, message: 'position is required', code: 'REQUIRED_FIELD' });
    } else {
      if (w.position.w < 1) errors.push({ path: `${path}.position.w`, message: 'width must be >= 1', code: 'INVALID_POSITION' });
      if (w.position.h < 1) errors.push({ path: `${path}.position.h`, message: 'height must be >= 1', code: 'INVALID_POSITION' });
    }

    // التحقق من مرجع مصدر البيانات
    if (w.dataSource && !dsNames.has(w.dataSource)) {
      errors.push({
        path: `${path}.dataSource`,
        message: `DataSource "${w.dataSource}" not found in dataSources`,
        code: 'INVALID_DATASOURCE_REF'
      });
    }

    // التحقق من refreshOn variables
    w.refreshOn?.forEach(v => {
      if (!varNames.has(v)) {
        warnings.push({
          path: `${path}.refreshOn`,
          message: `Variable "${v}" in refreshOn not found in variables`,
          code: 'INVALID_VARIABLE_REF'
        });
      }
    });

    // التحقق حسب نوع الويجت
    this.validateWidgetByKind(w, path, dsNames, varNames, errors, warnings);
  }

  private validateWidgetByKind(
    w: WidgetConfig,
    path: string,
    dsNames: Set<string>,
    varNames: Set<string>,
    errors: ValidationError[],
    warnings: ValidationWarning[]
  ): void {
    switch (w.kind) {
      case 'chart': {
        const cw = w as any;
        if (!cw.chartType) {
          errors.push({ path: `${path}.chartType`, message: 'chartType is required for chart widget', code: 'REQUIRED_FIELD' });
        }
        if (!cw.mapping) {
          errors.push({ path: `${path}.mapping`, message: 'mapping is required for chart widget', code: 'REQUIRED_FIELD' });
        }
        break;
      }
      case 'kpi': {
        const kw = w as any;
        if (!kw.valueField) {
          errors.push({ path: `${path}.valueField`, message: 'valueField is required for kpi widget', code: 'REQUIRED_FIELD' });
        }
        break;
      }
      case 'table': {
        const tw = w as any;
        if (!tw.columns || tw.columns.length === 0) {
          errors.push({ path: `${path}.columns`, message: 'At least one column is required', code: 'REQUIRED_FIELD' });
        }
        break;
      }
      case 'text': {
        const txtw = w as any;
        if (!txtw.content && txtw.content !== '') {
          errors.push({ path: `${path}.content`, message: 'content is required for text widget', code: 'REQUIRED_FIELD' });
        }
        break;
      }
      case 'filter': {
        const fw = w as any;
        if (!fw.variable) {
          errors.push({ path: `${path}.variable`, message: 'variable is required for filter widget', code: 'REQUIRED_FIELD' });
        } else if (!varNames.has(fw.variable)) {
          errors.push({ path: `${path}.variable`, message: `Variable "${fw.variable}" not defined`, code: 'INVALID_VARIABLE_REF' });
        }
        if (!fw.inputType) {
          errors.push({ path: `${path}.inputType`, message: 'inputType is required for filter widget', code: 'REQUIRED_FIELD' });
        }
        if (fw.dynamicOptions?.dataSource && !dsNames.has(fw.dynamicOptions.dataSource)) {
          errors.push({
            path: `${path}.dynamicOptions.dataSource`,
            message: `DataSource "${fw.dynamicOptions.dataSource}" not found`,
            code: 'INVALID_DATASOURCE_REF'
          });
        }
        break;
      }
    }
  }

  private validateDataSource(
    name: string,
    ds: DataSourceConfig,
    allNames: Set<string>,
    errors: ValidationError[],
    warnings: ValidationWarning[]
  ): void {
    const path = `dataSources.${name}`;

    switch (ds.type) {
      case 'dquery':
        if (!ds.endpoint) {
          errors.push({ path: `${path}.endpoint`, message: 'endpoint is required', code: 'REQUIRED_FIELD' });
        }
        if (!ds.let || Object.keys(ds.let).length === 0) {
          errors.push({ path: `${path}.let`, message: 'let must have at least one entity', code: 'REQUIRED_FIELD' });
        }
        if (!ds.expression || Object.keys(ds.expression).length === 0) {
          errors.push({ path: `${path}.expression`, message: 'expression must have at least one field', code: 'REQUIRED_FIELD' });
        }
        break;

      case 'rest':
        if (!ds.url) {
          errors.push({ path: `${path}.url`, message: 'url is required', code: 'REQUIRED_FIELD' });
        }
        break;

      case 'static':
        if (!Array.isArray(ds.data)) {
          errors.push({ path: `${path}.data`, message: 'data must be an array', code: 'INVALID_TYPE' });
        }
        break;

      case 'derived':
        if (!ds.source) {
          errors.push({ path: `${path}.source`, message: 'source is required', code: 'REQUIRED_FIELD' });
        } else if (!allNames.has(ds.source)) {
          errors.push({ path: `${path}.source`, message: `Source "${ds.source}" not found`, code: 'INVALID_DATASOURCE_REF' });
        }
        break;
    }
  }
}
