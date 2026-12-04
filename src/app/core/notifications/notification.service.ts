import { Injectable, inject } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { MessageService } from 'primeng/api';

import { ApiError } from '../api/api-error';

/**
 * The one way the app shows a toast (task 36). Components never talk to PrimeNG's MessageService
 * directly, so the look, the timing and the translations stay the same everywhere.
 */
@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly messages = inject(MessageService);
  private readonly transloco = inject(TranslocoService);
  private lastApiError = { summary: '', at: 0 };

  success(key: string, params?: Record<string, unknown>): void {
    this.messages.add({
      severity: 'success',
      summary: this.transloco.translate(key, params),
      life: 4000,
    });
  }

  error(key: string, params?: Record<string, unknown>): void {
    this.messages.add({
      severity: 'error',
      summary: this.transloco.translate(key, params),
      life: 8000,
    });
  }

  /** "Something went wrong" + "Reference: 4f6c2a9e" so the user can quote it and we can find the log lines. */
  apiError(error: ApiError): void {
    const summary = this.transloco.translate(
      error.status === 0 ? 'errors.network' : 'errors.unexpected',
    );
    const detail = error.correlationId
      ? this.transloco.translate('errors.reference', { id: error.correlationId.slice(0, 8) })
      : undefined;

    // 5 calls failing at once (API down) = one toast, not 5 identical ones.
    const now = Date.now();
    if (summary === this.lastApiError.summary && now - this.lastApiError.at < 3000) {
      return;
    }
    this.lastApiError = { summary, at: now };

    this.messages.add({ severity: 'error', summary, detail, life: 10000 });
  }
}
