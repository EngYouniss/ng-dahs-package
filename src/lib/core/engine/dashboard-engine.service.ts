// core/engine/dashboard-engine.service.ts

import { Injectable, effect, DestroyRef, inject } from '@angular/core';
import { DashboardConfig, DataSourceConfig } from '../../schema';
import { VariableStore } from '../state/variable-store.service';
import { DashboardStateService } from '../state/dashboard-state.service';
import { ConfigValidator } from '../validation/config-validator.service';
import { DataSourceEngine } from '../../data/data-source-engine.service';
import { InteractionBus, DashboardEvent } from '../../interactions/interaction-bus.service';
import { ThemeEngine } from '../../theming/theme-engine.service';
import { WidgetInteraction, InteractionAction } from '../../schema/interaction';
import { evaluateExpression } from '../../utils/expression-evaluator';
import { safeAccess } from '../../utils/safe-access';

@Injectable()
export class DashboardEngine {
  private config!: DashboardConfig;
  private destroyRef = inject(DestroyRef);
  private variableWatcherCleanups: (() => void)[] = [];

  constructor(
    private variableStore: VariableStore,
    private dashboardState: DashboardStateService,
    private configValidator: ConfigValidator,
    private dataSourceEngine: DataSourceEngine,
    private interactionBus: InteractionBus,
    private themeEngine: ThemeEngine
  ) {}

  /**
   * نقطة الدخول الرئيسية: تهيئة الداشبورد بالكامل.
   */
  init(config: DashboardConfig): void {
    this.dashboardState.setPhase('validating');

    // 1) التحقق من صحة الكونفقريشن
    const validation = this.configValidator.validate(config);
    if (!validation.valid) {
      const errorMsg = validation.errors.map(e => `[${e.path}] ${e.message}`).join('; ');
      this.dashboardState.setPhase('error', errorMsg);
      console.error('Dashboard config validation failed:', validation.errors);
      return;
    }

    this.config = config;
    this.dashboardState.setPhase('initializing');

    // 2) تهيئة المتغيرات
    if (config.variables) {
      this.variableStore.init(config.variables);
    }

    // 3) تهيئة الثيم
    if (config.theme) {
      this.themeEngine.apply(config.theme);
    }

    // 4) تهيئة مصادر البيانات
    const dataSources = config.dataSources ?? {};
    const dsNames = Object.keys(dataSources);
    this.dataSourceEngine.init(dataSources);

    this.dashboardState.setWidgetCount(config.widgets.length);
    this.dashboardState.setDataSourceCounts(0, dsNames.length);

    // 5) تحميل البيانات (إذا autoLoadData)
    if (config.settings?.autoLoadData !== false) {
      this.loadAllDataSources();
    }

    // 6) إعداد مراقبة refreshOn
    this.setupVariableWatchers();

    this.dashboardState.setPhase('ready');
  }

  /**
   * تحميل جميع مصادر البيانات.
   */
  loadAllDataSources(): void {
    const dataSources = this.config.dataSources ?? {};
    this.dashboardState.setPhase('loading');

    // نحمّل الـ derived أخيرًا لأنها تعتمد على مصادر أخرى
    const regular = Object.entries(dataSources).filter(([_, ds]) => ds.type !== 'derived');
    const derived = Object.entries(dataSources).filter(([_, ds]) => ds.type === 'derived');

    for (const [name, config] of regular) {
      this.dataSourceEngine.load(name, config);
    }

    // تحميل الـ derived بعد فترة قصيرة ليكون المصدر الأصلي جاهزًا
    if (derived.length > 0) {
      setTimeout(() => {
        for (const [name, config] of derived) {
          this.dataSourceEngine.load(name, config);
        }
      }, 50);
    }
  }

  /**
   * إعادة تحميل مصدر بيانات واحد.
   */
  refreshDataSource(name: string): void {
    const config = this.config.dataSources?.[name];
    if (config) {
      this.dataSourceEngine.refresh(name, config);
    }
  }

  /**
   * إعادة تحميل كل مصادر البيانات المرتبطة بمتغير محدد.
   */
  refreshByVariable(variableName: string): void {
    for (const widget of this.config.widgets) {
      if (widget.refreshOn?.includes(variableName) && widget.dataSource) {
        this.refreshDataSource(widget.dataSource);
      }
    }
  }

  /**
   * تنفيذ تفاعل (من widget-host عند حدث ما).
   */
  executeInteraction(
    widgetId: string,
    interaction: WidgetInteraction,
    eventData?: Record<string, unknown>
  ): void {
    // فحص الشرط
    if (interaction.condition) {
      const context = {
        ...this.variableStore.values(),
        event: eventData ?? {},
      };
      if (!evaluateExpression(interaction.condition, context)) {
        return;
      }
    }

    for (const action of interaction.actions) {
      this.executeAction(widgetId, action, eventData);
    }
  }

  /**
   * الحصول على الكونفقريشن الحالي.
   */
  getConfig(): DashboardConfig {
    return this.config;
  }

  /**
   * تنظيف عند التدمير.
   */
  destroy(): void {
    this.variableWatcherCleanups.forEach(cleanup => cleanup());
    this.variableWatcherCleanups = [];
    this.dataSourceEngine.dispose();
    this.dashboardState.reset();
  }

  // ─────── Private ───────

  private executeAction(
    widgetId: string,
    action: InteractionAction,
    eventData?: Record<string, unknown>
  ): void {
    switch (action.type) {
      case 'setVariable': {
        let value: unknown;
        if (action.valueFrom.source === 'event') {
          value = safeAccess(eventData ?? {}, action.valueFrom.path);
        } else {
          value = action.valueFrom.value;
        }
        this.variableStore.set(action.name, value);
        break;
      }

      case 'refreshDataSource':
        this.refreshDataSource(action.target);
        break;

      case 'refreshWidget': {
        const widget = this.config.widgets.find(w => w.id === action.target);
        if (widget?.dataSource) {
          this.refreshDataSource(widget.dataSource);
        }
        break;
      }

      case 'navigate': {
        let url = action.url;
        if (action.interpolateVariables) {
          const vars = this.variableStore.values();
          url = url.replace(/\{\{(\w+)\}\}/g, (_, name) => String(vars[name] ?? ''));
        }
        if (action.openInNewTab) {
          window.open(url, '_blank');
        } else {
          window.location.href = url;
        }
        break;
      }

      case 'emitEvent':
        this.interactionBus.emit({
          type: action.eventName,
          source: widgetId,
          payload: action.payload ?? {},
        });
        break;

      case 'resetVariables':
        this.variableStore.reset(action.names);
        break;
    }
  }

  /**
   * إعداد مراقبات على المتغيرات.
   * عند تغيّر variable، يُعاد تحميل كل ويجت لديه refreshOn يتضمنه.
   */
  private setupVariableWatchers(): void {
    const variableNames = Object.keys(this.config.variables ?? {});

    // لكل متغير، نُنشئ effect يُراقب تغيّره
    for (const varName of variableNames) {
      const watchSignal = this.variableStore.watch(varName);

      // نستخدم effect لمراقبة التغيرات
      const effectRef = effect(() => {
        const _currentValue = watchSignal(); // اشتراك تلقائي
        // عند أي تغيير → إعادة تحميل المتأثرين
        this.refreshByVariable(varName);
      });

      this.destroyRef.onDestroy(() => effectRef.destroy());
    }
  }
}
