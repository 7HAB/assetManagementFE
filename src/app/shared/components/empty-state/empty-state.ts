import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * A big icon + a title + a line of text, centred. Used for "nothing here yet", not found,
 * not permitted... Buttons/links go inside: <app-empty-state ...><a ...>Go home</a></app-empty-state>
 */
@Component({
  selector: 'app-empty-state',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="icon" [class]="'icon--' + tone()" aria-hidden="true"
      ><i [class]="'pi ' + icon()"></i
    ></span>
    @if (code()) {
      <p class="code">{{ code() }}</p>
    }
    <h2 class="title">{{ title() }}</h2>
    <p class="text">{{ text() }}</p>
    <div class="actions"><ng-content /></div>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 3.5rem 1.5rem;
      text-align: center;
      border: 1px dashed var(--p-surface-300);
      border-radius: 1rem;
      background: var(--p-surface-0);
    }
    .icon {
      display: grid;
      place-items: center;
      inline-size: 3.5rem;
      block-size: 3.5rem;
      margin-block-end: 1.25rem;
      border-radius: 50%;
      font-size: 1.5rem;

      .pi {
        font-size: inherit; // PrimeIcons sets its own size: use the circle's
      }

      &--primary {
        background: var(--p-primary-50);
        color: var(--p-primary-600);
      }
      &--warn {
        background: var(--p-amber-50);
        color: var(--p-amber-600);
      }
      &--muted {
        background: var(--p-surface-100);
        color: var(--p-surface-500);
      }
    }
    .code {
      margin: 0 0 0.25rem;
      font-size: 0.8125rem;
      font-weight: 600;
      letter-spacing: 0.08em;
      color: var(--p-surface-400);
    }
    .title {
      margin: 0 0 0.5rem;
      font-size: 1.25rem;
      font-weight: 600;
      color: var(--p-surface-900);
    }
    .text {
      max-inline-size: 28rem;
      margin: 0 0 1.5rem;
      color: var(--p-surface-500);
      line-height: 1.6;
    }
    .actions {
      display: flex;
      gap: 0.5rem;
    }
    .actions:empty {
      display: none;
    }
  `,
})
export class EmptyState {
  readonly icon = input.required<string>();
  readonly title = input.required<string>();
  readonly text = input.required<string>();
  readonly code = input<string>();
  readonly tone = input<'primary' | 'warn' | 'muted'>('primary');
}
