// components/renderers/text-renderer/text-renderer.component.ts

import {
  Component, Input, inject, computed, signal,
  OnChanges, SimpleChanges, SecurityContext
} from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { TextWidgetConfig } from '../../../schema/widget/text-widget';
import { VariableStore } from '../../../core/state/variable-store.service';
import { interpolateTemplate } from '../../../utils/expression-evaluator';

@Component({
  selector: 'dash-text-renderer',
  standalone: true,
  template: `
    <div
      class="dash-text"
      [style.fontSize.px]="config.fontSize ?? 14"
      [style.textAlign]="config.textAlign ?? 'left'"
      [style.color]="config.textColor ?? 'inherit'"
    >
      @if (config.isHtml) {
        <div [innerHTML]="safeHtml()"></div>
      } @else {
        {{ interpolated() }}
      }
    </div>
  `,
  styles: [`
    .dash-text {
      height: 100%;
      display: flex;
      align-items: center;
      padding: 8px;
      line-height: 1.6;
      color: var(--dash-text-primary);
    }
  `],
})
export class TextRendererComponent implements OnChanges {
  @Input() config!: TextWidgetConfig;

  private variableStore = inject(VariableStore);
  private sanitizer = inject(DomSanitizer);

  private _content = signal('');

  interpolated = computed(() => {
    const vars = this.variableStore.values();
    return interpolateTemplate(this._content(), vars as Record<string, unknown>);
  });

  safeHtml = computed<SafeHtml>(() => {
    const html = this.interpolated();
    // تنظيف HTML للأمان
    return this.sanitizer.sanitize(SecurityContext.HTML, html) ?? '';
  });

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['config']) {
      this._content.set(this.config?.content ?? '');
    }
  }
}
