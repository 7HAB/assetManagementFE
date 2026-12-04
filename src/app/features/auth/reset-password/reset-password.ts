import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { Button } from 'primeng/button';
import { Message } from 'primeng/message';
import { Password } from 'primeng/password';

import { ApiError } from '../../../core/api/api-error';
import { AuthService } from '../../../core/auth/auth.service';
import { HasUnsavedChanges } from '../../../core/guards/unsaved-changes.guard';
import { NotificationService } from '../../../core/notifications/notification.service';
import { FieldError } from '../../../shared/forms/field-error';
import { applyServerErrors } from '../../../shared/forms/server-errors';

/**
 * Task 34: the page the email link opens (/reset-password?token=...).
 * Also the first user of the "unsaved changes" guard: typed a password and clicked away -> asked first.
 */
@Component({
  selector: 'app-reset-password',
  imports: [ReactiveFormsModule, RouterLink, TranslocoPipe, Button, Message, Password, FieldError],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './reset-password.html',
  styleUrl: '../auth-form.scss',
})
export class ResetPassword implements HasUnsavedChanges {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly notifications = inject(NotificationService);

  /** From the link: ?token=... */
  readonly token = input<string>();

  // Same rules as the API's PasswordRules, so most mistakes are caught before sending.
  // The API still checks: these are for speed, not trust.
  protected readonly form = inject(NonNullableFormBuilder).group(
    {
      newPassword: [
        '',
        [
          Validators.required,
          Validators.minLength(8),
          Validators.maxLength(128),
          Validators.pattern(/[A-Z]/),
          Validators.pattern(/[a-z]/),
          Validators.pattern(/[0-9]/),
        ],
      ],
      confirmPassword: ['', [Validators.required]],
    },
    { validators: passwordsMatch },
  );

  protected readonly submitting = signal(false);
  /** Translation key for the banner above the form, or null. */
  protected readonly tokenProblem = signal<string | null>(null);
  private saved = false;

  hasUnsavedChanges(): boolean {
    return this.form.dirty && !this.saved;
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.tokenProblem.set(null);

    this.auth
      .resetPassword({
        token: this.token() ?? '',
        newPassword: this.form.getRawValue().newPassword,
      })
      .subscribe({
        next: () => {
          this.saved = true;
          this.notifications.success('auth.reset.done');
          void this.router.navigate(['/login']);
        },
        error: (error: ApiError) => {
          this.submitting.set(false);
          if (error.status === 400) {
            // Password rule errors go under the password field. A bad/expired link comes back as an
            // error on "token", which has no input: show our own translated banner for it
            // (the API's text is English only).
            const unmatched = applyServerErrors(this.form, error);
            this.tokenProblem.set(unmatched.length > 0 ? 'auth.reset.badToken' : null);
          } else if (error.status === 429) {
            // Too many tries from this computer: the API says wait a minute.
            this.notifications.error('errors.tooManyRequests');
          }
        },
      });
  }
}

function passwordsMatch(group: AbstractControl): ValidationErrors | null {
  const confirm = group.get('confirmPassword');
  const mismatch = group.get('newPassword')?.value !== confirm?.value;

  // Put the error on the confirm field itself, so it shows under that field.
  // Keep any other errors it has (e.g. required) and only add/remove "mismatch".
  if (confirm) {
    const others = { ...confirm.errors };
    delete others['mismatch'];
    if (mismatch && confirm.value) {
      others['mismatch'] = true;
    }
    confirm.setErrors(Object.keys(others).length ? others : null);
  }
  return null;
}
