import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, catchError, finalize, map, of, shareReplay, tap, throwError } from 'rxjs';

import { environment } from '../../../environments/environment';
import { isApiError } from '../api/api-error';
import { silent } from '../http/http-context';
import { AuthResponse, CurrentUser, LoginRequest, ResetPasswordRequest, Role } from './auth.models';

/**
 * Who is signed in (task 30). State lives in signals, so templates and computed() values
 * update by themselves when someone signs in or out.
 *
 * Where the tokens are (decision R6.8):
 *  - access token: ONLY in this service's memory. Never localStorage: any script on the page could read it.
 *    A page reload loses it, and restoreSession() gets a new one from the refresh cookie.
 *  - refresh token: an httpOnly cookie the browser handles. This code never sees it.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly baseUrl = `${environment.apiUrl}/auth`;

  private readonly accessToken = signal<string | null>(null);
  private readonly currentUser = signal<CurrentUser | null>(null);

  /** The one refresh call in flight, shared by everyone who needs it (see refresh()). */
  private refreshInFlight$: Observable<string> | null = null;

  readonly user = this.currentUser.asReadonly();
  readonly isAuthenticated = computed(() => this.currentUser() !== null);
  readonly isAdmin = computed(() => this.currentUser()?.role === 'Admin');

  /** For the interceptor: the token to put in the Authorization header, if any. */
  token(): string | null {
    return this.accessToken();
  }

  hasRole(roles: readonly Role[]): boolean {
    const role = this.currentUser()?.role;
    return role !== undefined && roles.includes(role);
  }

  login(request: LoginRequest): Observable<CurrentUser> {
    return this.http
      .post<AuthResponse>(`${this.baseUrl}/login`, request, { withCredentials: true })
      .pipe(map((response) => this.startSession(response)));
  }

  /**
   * New access token from the refresh cookie.
   * Several requests can hit a 401 at the same moment (the token expired for all of them).
   * They must NOT each call /refresh: the API rotates the cookie, so the 2nd call would send an
   * already-used token and the API would treat it as theft and sign us out. So the first caller
   * starts the request and everyone else subscribes to the same one (shareReplay).
   */
  refresh(): Observable<string> {
    this.refreshInFlight$ ??= this.http
      .post<AuthResponse>(`${this.baseUrl}/refresh`, null, {
        withCredentials: true,
        context: silent(),
      })
      .pipe(
        map((response) => {
          this.startSession(response);
          return response.accessToken;
        }),
        catchError((error: unknown) => {
          // Only a 401 means "the session is over". A network error keeps the state as it is.
          if (isApiError(error) && error.status === 401) {
            this.clearSession();
          }
          return throwError(() => error);
        }),
        finalize(() => (this.refreshInFlight$ = null)),
        shareReplay({ bufferSize: 1, refCount: false }),
      );

    return this.refreshInFlight$;
  }

  /**
   * Runs once when the app starts (app.config.ts). If the browser still has a valid refresh cookie,
   * the user stays signed in after a reload. If not, we just start signed out: never an error.
   */
  restoreSession(): Observable<void> {
    return this.refresh().pipe(
      map(() => undefined),
      catchError(() => of(undefined)),
    );
  }

  /** Server logout (revokes the refresh token, deletes the cookie), then back to the login page. */
  logout(): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/logout`, null, { withCredentials: true }).pipe(
      catchError(() => of(undefined)), // even if the API is unreachable, we still sign out locally
      tap(() => this.signOutLocally()),
      map(() => undefined),
    );
  }

  /** Forget the session in this tab and go to the login page (keeping where we were, to come back after). */
  signOutLocally(returnUrl?: string): void {
    this.clearSession();
    void this.router.navigate(['/login'], { queryParams: returnUrl ? { returnUrl } : {} });
  }

  forgotPassword(email: string): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/forgot-password`, { email });
  }

  resetPassword(request: ResetPasswordRequest): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/reset-password`, request, {
      withCredentials: true,
    });
  }

  private startSession(response: AuthResponse): CurrentUser {
    this.accessToken.set(response.accessToken);
    this.currentUser.set(response.user);
    return response.user;
  }

  private clearSession(): void {
    this.accessToken.set(null);
    this.currentUser.set(null);
  }
}
