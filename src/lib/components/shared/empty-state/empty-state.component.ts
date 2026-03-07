// components/shared/empty-state/empty-state.component.ts

import { Component, Input } from '@angular/core';

@Component({
  selector: 'dash-empty-state',
  standalone: true,
  template: `
    <div class="dash-empty">
      <div class="dash-empty__icon">📭</div>
      <div class="dash-empty__message">{{ message }}</div>
    </div>
  `,
  styles: [`
    .dash-empty {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 100%;
      padding: 24px;
      color: var(--dash-text-secondary, #8C8C8C);
    }
    .dash-empty__icon { font-size: 32px; margin-bottom: 8px; }
    .dash-empty__message { font-size: 13px; }
  `],
})
export class EmptyStateComponent {
  @Input() message = 'لا توجد بيانات';
}
