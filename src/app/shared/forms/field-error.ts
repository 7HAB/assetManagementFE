import { ChangeDetectionStrategy, Component, computed, effect, input, signal } from '@angular/core';
import { AbstractControl } from '@angular/forms';
import { TranslocoPipe } from '@jsverse/transloco';

/**
 * Shows the first error of a control under the field, once the user has touched it.
 * Client errors (required, email, minlength...) come from translations; server errors (task 35)
 * arrive already written by the API.
 *
 * Usage: <app-field-error [control]="form.controls.email" id="email-error" />
 * and on the input: [attr.aria-describedby]="'email-error'" so screen readers read it.
 */
@Component({
  selector: 'app-field-error',
  imports: [TranslocoPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (message(); as m) {
      <small class="field-error" role="alert">
        @if (m.server) {
          {{ m.server }}
        } @else {
          {{ 'validation.' + m.key | transloco: m.params }}
        }
      </small>
    }
  `,
  styles: `
    .field-error {
      display: block;
      margin-block-start: 0.25rem;
      color: var(--p-red-500);
      font-size: 0.8125rem;
    }
  `,
})
export class FieldError {
  readonly control = input.required<AbstractControl>();

  // Reactive forms aren't signals yet, so we listen to control.events (value, status, touched...)
  // and bump a counter; message() reads the counter, so it re-runs after every change.
  private readonly version = signal(0);

  constructor() {
    effect((onCleanup) => {
      const subscription = this.control().events.subscribe(() => this.version.update((v) => v + 1));
      onCleanup(() => subscription.unsubscribe());
    });
  }

  readonly message = computed(() => {
    this.version();
    const control = this.control();
    if (!control.errors || !(control.touched || control.dirty)) {
      return null;
    }

    const [key, value] = Object.entries(control.errors)[0];
    if (key === 'server') {
      return { key, server: String(value), params: {} };
    }

    // e.g. minlength -> { requiredLength: 8 } -> "At least {{requiredLength}} characters"
    return { key, server: null, params: typeof value === 'object' && value !== null ? value : {} };
  });
}
