// ng-dashboard-kit.module.ts

import { ModuleWithProviders, NgModule } from '@angular/core';
import { HttpClientModule } from '@angular/common/http';
import { DashboardShellComponent } from './components/dashboard-shell/dashboard-shell.component';

import { DashboardEngine } from './core/engine/dashboard-engine.service';
import { DashboardStateService } from './core/state/dashboard-state.service';
import { VariableStore } from './core/state/variable-store.service';
import { ConfigValidator } from './core/validation/config-validator.service';
import { WidgetRegistry } from './core/registry/widget-registry.service';
import { ChartAdapterRegistry } from './core/registry/chart-adapter-registry.service';
import { FormatService } from './core/format/format.service';

import { DataSourceEngine } from './data/data-source-engine.service';
import { DataCacheService } from './data/cache/data-cache.service';
import { StaticResolver } from './data/resolvers/static-resolver';
import { RestResolver } from './data/resolvers/rest-resolver';
import { DQueryResolver } from './data/resolvers/dquery-resolver';
import { DerivedResolver } from './data/resolvers/derived-resolver';
import { TransformPipeline } from './data/transform/transform-pipeline.service';

import { InteractionBus } from './interactions/interaction-bus.service';

import { EChartsFactory } from './adapters/echarts/echarts-factory.service';
import { EChartsThemeBridge } from './adapters/echarts/echarts-theme-bridge.service';

import { GridLayoutService } from './layout/grid-layout.service';
import { ThemeEngine } from './theming/theme-engine.service';

// Chart Adapters
import { BarChartAdapter } from './adapters/echarts/chart-adapters/bar-chart.adapter';
import { LineChartAdapter } from './adapters/echarts/chart-adapters/line-chart.adapter';
import { PieChartAdapter } from './adapters/echarts/chart-adapters/pie-chart.adapter';
import { ScatterChartAdapter } from './adapters/echarts/chart-adapters/scatter-chart.adapter';
import { AreaChartAdapter } from './adapters/echarts/chart-adapters/area-chart.adapter';

import {
    DASHBOARD_API_BASE_URL,
    DASHBOARD_HTTP_INTERCEPTOR,
    DashboardHttpInterceptorFn
} from './core/tokens';

// ──────────────────────────────────────────
// خيارات التهيئة
// ──────────────────────────────────────────
export interface DashboardKitConfig {
    /** Base URL للـ API endpoints */
    apiBaseUrl?: string;

    /** دالة لإضافة headers مخصصة (مثل JWT) */
    httpInterceptor?: DashboardHttpInterceptorFn;
}

// ──────────────────────────────────────────
// Standalone Providers Function (Angular 18+)
// ──────────────────────────────────────────
export function provideDashboardKit(config?: DashboardKitConfig) {
    const providers: any[] = [
        // Core
        DashboardEngine,
        DashboardStateService,
        VariableStore,
        ConfigValidator,
        WidgetRegistry,
        ChartAdapterRegistry,
        FormatService,

        // Data
        DataSourceEngine,
        DataCacheService,
        StaticResolver,
        RestResolver,
        DQueryResolver,
        DerivedResolver,
        TransformPipeline,

        // Interactions
        InteractionBus,

        // ECharts
        EChartsFactory,
        EChartsThemeBridge,

        // Layout & Theme
        GridLayoutService,
        ThemeEngine,
    ];

    // Optional tokens
    if (config?.apiBaseUrl) {
        providers.push({
            provide: DASHBOARD_API_BASE_URL,
            useValue: config.apiBaseUrl,
        });
    }

    if (config?.httpInterceptor) {
        providers.push({
            provide: DASHBOARD_HTTP_INTERCEPTOR,
            useValue: config.httpInterceptor,
        });
    }

    return providers;
}

// ──────────────────────────────────────────
// Chart Adapter Initializer
// ──────────────────────────────────────────
export function registerBuiltInAdapters(registry: ChartAdapterRegistry): void {
    registry.registerMany([
        new BarChartAdapter(),
        new LineChartAdapter(),
        new PieChartAdapter(),
        new ScatterChartAdapter(),
        new AreaChartAdapter(),
    ]);
}

// ──────────────────────────────────────────
// NgModule (للمشاريع التي تفضل NgModule)
// ──────────────────────────────────────────
@NgModule({
    imports: [
        HttpClientModule,
        DashboardShellComponent,
    ],
    exports: [
        DashboardShellComponent,
    ],
})
export class NgDashboardKitModule {
    static forRoot(config?: DashboardKitConfig): ModuleWithProviders<NgDashboardKitModule> {
        return {
            ngModule: NgDashboardKitModule,
            providers: provideDashboardKit(config),
        };
    }
}