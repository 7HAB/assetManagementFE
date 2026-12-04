import { ErrorHandler, Injectable, inject } from '@angular/core';

import { isApiError } from '../api/api-error';
import { NotificationService } from '../notifications/notification.service';

/**
 * Last stop for errors nobody caught (task 36): a bug in a component, a failed lazy-loaded chunk...
 * Logs it for the developer and tells the user something went wrong, instead of a silently dead button.
 * API errors are skipped: the error interceptor already showed them (or the form did).
 */
@Injectable()
export class GlobalErrorHandler implements ErrorHandler {
  private readonly notifications = inject(NotificationService);

  handleError(error: unknown): void {
    console.error(error);

    const actual = unwrapPromiseRejection(error);
    if (isApiError(actual)) {
      return;
    }

    this.notifications.error('errors.unexpected');
  }
}

// Unhandled promise rejections arrive wrapped as { rejection: theRealError }.
function unwrapPromiseRejection(error: unknown): unknown {
  return typeof error === 'object' && error !== null && 'rejection' in error
    ? (error as { rejection: unknown }).rejection
    : error;
}
