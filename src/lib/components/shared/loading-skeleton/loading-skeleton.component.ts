// components/shared/loading-skeleton/loading-skeleton.component.ts

import { Component, Input } from '@angular/core';

@Component({
  selector: 'dash-loading-skeleton',
  standalone: true,
  template: `
    <div class="dash-skeleton" [style.height]="height">
      <div class="dash-skeleton__shimmer"></div>
      <span class="dash-skeleton__text">{{ message }}</span>
    </div>
  `,
  styles: [`
    .dash-skeleton {
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--dash-surface, #fff);
      border-radius: var(--dash-card-radius, 8px);
      position: relative;
      overflow: hidden;
    }
    .dash-skeleton__shimmer {
      position: absolute;
      inset: 0;
      background: linear-gradient(90deg, transparent, rgba(0,0,0,0.04), transparent);
      animation: shimmer 1.5s infinite;
    }
    .dash-skeleton__text {
      color: var(--dash-text-secondary, #8C8C8C);
      font-size: 13px;
      z-index: 1;
    }
    @keyframes shimmer {
      0% { transform: translateX(-100%); }
      100% { transform: translateX(100%); }
    }
  `],
})
export class LoadingSkeletonComponent {
  @Input() height = '100%';
  @Input() message = 'جاري التحميل...';
}