// public-api.ts

// ─── Schema (export * يعمل بدون مشاكل مع isolatedModules) ───
export * from './lib/schema/dashboard-config';
export * from './lib/schema/layout';
export * from './lib/schema/variable';
export * from './lib/schema/interaction';
export * from './lib/schema/format';
export * from './lib/schema/transform';
export * from './lib/schema/theme';
export * from './lib/schema/validation-result';
export * from './lib/schema/data-source';
export * from './lib/schema/widget';

// ─── Core Services ───
export { DashboardEngine } from './lib/core/engine/dashboard-engine.service';
export { DashboardStateService } from './lib/core/state/dashboard-state.service';
export type { DashboardPhase } from './lib/core/state/dashboard-state.service';
export type { DashboardStateSnapshot } from './lib/core/state/dashboard-state.service';
export { VariableStore } from './lib/core/state/variable-store.service';
export { ConfigValidator } from './lib/core/validation/config-validator.service';
export { WidgetRegistry } from './lib/core/registry/widget-registry.service';
export type { WidgetRendererEntry } from './lib/core/registry/widget-registry.service';
export { ChartAdapterRegistry } from './lib/core/registry/chart-adapter-registry.service';
export { FormatService } from './lib/core/format/format.service';
export type { CustomFormatterFn } from './lib/core/format/format.service';

// ─── Tokens ───
export { DASHBOARD_CONFIG } from './lib/core/tokens';
export { DASHBOARD_API_BASE_URL } from './lib/core/tokens';
export { DASHBOARD_HTTP_INTERCEPTOR } from './lib/core/tokens';
export type { DashboardHttpInterceptorFn } from './lib/core/tokens';

// ─── Data Layer ───
export { DataSourceEngine } from './lib/data/data-source-engine.service';
export type { DataSourceState } from './lib/data/data-source-engine.service';
export type { ResolvedData } from './lib/data/resolved-data';
export { DataCacheService } from './lib/data/cache/data-cache.service';
export { DQueryResolver } from './lib/data/resolvers/dquery-resolver';
export { RestResolver } from './lib/data/resolvers/rest-resolver';
export { StaticResolver } from './lib/data/resolvers/static-resolver';
export { DerivedResolver } from './lib/data/resolvers/derived-resolver';
export { TransformPipeline } from './lib/data/transform/transform-pipeline.service';

// ─── Interactions ───
export { InteractionBus } from './lib/interactions/interaction-bus.service';
export type { DashboardEvent } from './lib/interactions/interaction-bus.service';

// ─── Adapters ───
export type { ChartAdapter } from './lib/adapters/echarts/chart-adapters/chart-adapter.interface';
export { EChartsFactory } from './lib/adapters/echarts/echarts-factory.service';
export type { EChartsInstance } from './lib/adapters/echarts/echarts-factory.service';
export { EChartsThemeBridge } from './lib/adapters/echarts/echarts-theme-bridge.service';
export { BarChartAdapter } from './lib/adapters/echarts/chart-adapters/bar-chart.adapter';
export { LineChartAdapter } from './lib/adapters/echarts/chart-adapters/line-chart.adapter';
export { PieChartAdapter } from './lib/adapters/echarts/chart-adapters/pie-chart.adapter';
export { ScatterChartAdapter } from './lib/adapters/echarts/chart-adapters/scatter-chart.adapter';
export { AreaChartAdapter } from './lib/adapters/echarts/chart-adapters/area-chart.adapter';

// ─── Layout & Theme ───
export { GridLayoutService } from './lib/layout/grid-layout.service';
export type { ComputedCellStyle } from './lib/layout/grid-layout.service';
export { ThemeEngine } from './lib/theming/theme-engine.service';

// ─── Components ───
export { DashboardShellComponent } from './lib/components/dashboard-shell/dashboard-shell.component';
export { WidgetHostComponent } from './lib/components/widget-host/widget-host.component';
export { ChartRendererComponent } from './lib/components/renderers/chart-renderer/chart-renderer.component';
export { KpiRendererComponent } from './lib/components/renderers/kpi-renderer/kpi-renderer.component';
export { TableRendererComponent } from './lib/components/renderers/table-renderer/table-renderer.component';
export { TextRendererComponent } from './lib/components/renderers/text-renderer/text-renderer.component';
export { FilterRendererComponent } from './lib/components/renderers/filter-renderer/filter-renderer.component';
export { LoadingSkeletonComponent } from './lib/components/shared/loading-skeleton/loading-skeleton.component';
export { ErrorCardComponent } from './lib/components/shared/error-card/error-card.component';
export { EmptyStateComponent } from './lib/components/shared/empty-state/empty-state.component';

// ─── Utils ───
export { deepMerge } from './lib/utils/deep-merge';
export { safeAccess, safeSet } from './lib/utils/safe-access';
export { evaluateExpression, interpolateTemplate, safeEvaluateMath } from './lib/utils/expression-evaluator';

// ─── Module & Providers ───
export { NgDashboardKitModule } from './lib/ng-dashboard-kit.module';
export { provideDashboardKit } from './lib/ng-dashboard-kit.module';
export { registerBuiltInAdapters } from './lib/ng-dashboard-kit.module';
export type { DashboardKitConfig } from './lib/ng-dashboard-kit.module';