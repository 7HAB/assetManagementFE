import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * The title row at the top of every page: title, a short line under it, and buttons on the far side.
 * Usage:
 *   <app-page-header [title]="'users.title' | transloco" [subtitle]="...">
 *     <p-button label="New" />   <- anything inside goes on the right (left in Arabic)
 *   </app-page-header>
 */
@Component({
  selector: 'app-page-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="text">
      <h1 class="title">{{ title() }}</h1>
      @if (subtitle()) {
        <p class="subtitle">{{ subtitle() }}</p>
      }
    </div>
    <div class="actions"><ng-content /></div>
  `,
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      justify-content: space-between;
      gap: 1rem;
      margin-block-end: 1.75rem;
    }
    .title {
      margin: 0;
      font-size: 1.625rem;
      font-weight: 600;
      letter-spacing: -0.02em;
      color: var(--p-surface-900);
    }
    .subtitle {
      margin: 0.375rem 0 0;
      color: var(--p-surface-500);
    }
    .actions {
      display: flex;
      gap: 0.5rem;
    }
  `,
})
export class PageHeader {
  readonly title = input.required<string>();
  readonly subtitle = input<string>();
}
