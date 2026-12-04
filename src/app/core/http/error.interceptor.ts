import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

import { toApiError } from '../api/api-error';
import { NotificationService } from '../notifications/notification.service';
import { SKIP_ERROR_TOAST } from './http-context';

/**
 * Task 31, part 2. Turns every failed call into an ApiError (ProblemDetails -> one typed object), and:
 *  - 403 -> the "not permitted" page,
 *  - API down / 5xx -> a toast with the correlation id ("Reference: ..."), because the caller usually
 *    can't do anything useful with those,
 *  - 400/404/409/422 -> left to the caller (forms show them next to the fields).
 * 401 is handled before this by the auth interceptor (refresh + retry).
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const notifications = inject(NotificationService);

  return next(req).pipe(
    catchError((error: unknown) => {
      if (!(error instanceof HttpErrorResponse)) {
        return throwError(() => error);
      }

      const apiError = toApiError(error);

      if (apiError.status === 403) {
        void router.navigate(['/not-permitted']);
      } else if (
        (apiError.status === 0 || apiError.status >= 500) &&
        !req.context.get(SKIP_ERROR_TOAST)
      ) {
        notifications.apiError(apiError);
      }

      return throwError(() => apiError);
    }),
  );
};
