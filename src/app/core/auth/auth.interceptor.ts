import { HttpErrorResponse, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';

import { environment } from '../../../environments/environment';
import { isApiError } from '../api/api-error';
import { AuthService } from './auth.service';

// Endpoints that manage the session themselves: no Bearer header, and a 401 from them
// means "wrong password" / "session over", not "token expired, refresh and retry".
const SESSION_ENDPOINTS = [
  '/auth/login',
  '/auth/refresh',
  '/auth/logout',
  '/auth/forgot-password',
  '/auth/reset-password',
];

/**
 * Task 31, part 1:
 *  1. adds "Authorization: Bearer <token>" to our API calls (never to other sites),
 *  2. on 401: refreshes ONCE (shared with any other request that failed at the same time), then retries,
 *  3. if the refresh fails too: signs out and goes to the login page, remembering where we were.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const isApi = req.url.startsWith(environment.apiUrl);
  const isSessionEndpoint = SESSION_ENDPOINTS.some((path) => req.url.includes(path));

  if (!isApi || isSessionEndpoint) {
    return next(req);
  }

  return next(withToken(req, auth.token())).pipe(
    catchError((error: unknown) => {
      if (!(error instanceof HttpErrorResponse) || error.status !== 401) {
        return throwError(() => error);
      }

      return auth.refresh().pipe(
        // Retry the ORIGINAL request with the new token. Only once: if this one fails with 401
        // again it goes straight to the caller (no loop).
        switchMap((newToken) => next(withToken(req, newToken))),
        catchError((refreshError: unknown) => {
          // Refresh said 401 = the session is really over. (Network errors don't sign you out:
          // the API might just be restarting.)
          if (isApiError(refreshError) && refreshError.status === 401) {
            auth.signOutLocally(router.url);
          }
          return throwError(() => refreshError);
        }),
      );
    }),
  );
};

function withToken(req: HttpRequest<unknown>, token: string | null): HttpRequest<unknown> {
  return token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;
}
