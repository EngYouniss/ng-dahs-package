// schema/interaction.ts

import { DQueryOperator } from './data-source/dquery-data-source';

/**
 * تعريف تفاعل واحد داخل widget.
 */
export interface WidgetInteraction {
  /** الحدث الذي يُشغّل التفاعل */
  trigger: InteractionTrigger;

  /** الإجراء الذي يتم تنفيذه */
  actions: InteractionAction[];

  /** شرط اختياري لتنفيذ الإجراء */
  condition?: SimpleExpression;
}

export type InteractionTrigger =
  | 'click'
  | 'dblclick'
  | 'init'
  | 'dataLoaded'
  | 'change'
  | 'legendChange'
  | 'dataZoom'
  | 'brush';

export type InteractionAction =
  | SetVariableAction
  | RefreshDataSourceAction
  | RefreshWidgetAction
  | NavigateAction
  | EmitEventAction
  | ResetVariablesAction;

export interface SetVariableAction {
  type: 'setVariable';
  name: string;

  /** من أين نأخذ القيمة */
  valueFrom:
    | { source: 'event'; path: string }   // مثل event.data.name
    | { source: 'static'; value: unknown };
}

export interface RefreshDataSourceAction {
  type: 'refreshDataSource';
  target: string;  // اسم الـ data source
}

export interface RefreshWidgetAction {
  type: 'refreshWidget';
  target: string;  // id الـ widget
}

export interface NavigateAction {
  type: 'navigate';
  url: string;
  /** هل يتم استبدال المتغيرات في الـ URL؟ */
  interpolateVariables?: boolean;
  openInNewTab?: boolean;
}

export interface EmitEventAction {
  type: 'emitEvent';
  eventName: string;
  payload?: Record<string, unknown>;
}

export interface ResetVariablesAction {
  type: 'resetVariables';
  names?: string[]; // إذا فارغة تُعاد كل المتغيرات
}

/**
 * تعبير بسيط للشروط — يبقى JSON-safe.
 */
export interface SimpleExpression {
  field: string;
  operator: 'eq' | 'neq' | 'gt' | 'lt' | 'in' | 'notNull' | 'isNull';
  value?: unknown;
}
