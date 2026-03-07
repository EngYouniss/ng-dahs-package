// components/shared/error-card/error-card.component.ts

import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'dash-error-card',
  standalone: true,
  template: `
    <div class="dash-error">
      <div class="dash-error__icon">⚠️</div>
      <div class="dash-error__message">{{ message }}</div>
      <button class="dash-error__retry" (click)="retry.emit()">إعادة المحاولة</button>
    </div>
  `,
  styles: [`
    .dash-error {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 100%;
      padding: 24px;
      text-align: center;
      color: var(--dash-text-secondary, #8C8C8C);
    }
    .dash-error__icon { font-size: 32px; margin-bottom: 8px; }
    .dash-error__message { font-size: 13px; margin-bottom: 16px; max-width: 300px; }
    .dash-error__retry {
      padding: 6px 16px;
      border: 1px solid var(--dash-border, #d9d9d9);
      border-radius: 4px;
      background: transparent;
      color: var(--dash-primary, #1890ff);
      cursor: pointer;
      font-size: 13px;
    }
    .dash-error__retry:hover { background: var(--dash-primary, #1890ff); color: #fff; }
  `],
})
export class ErrorCardComponent {
  @Input() message = 'حدث خطأ في تحميل البيانات';
  @Output() retry = new EventEmitter<void>();
}
