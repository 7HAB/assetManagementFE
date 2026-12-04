import { inject } from '@angular/core';
import { CanActivateFn, CanMatchFn, Route, Router, UrlSegment } from '@angular/router';

import { Role } from './auth.models';
import { AuthService } from './auth.service';

/**
 * Task 32. Guards only decide what the UI shows. The API checks every request again,
 * so a guard is about not showing a page that would fail anyway, NOT about security.
 */

/** Signed in, or off to /login?returnUrl=... so we can come back after signing in. */
export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.isAuthenticated()) {
    return true;
  }
  // No ?returnUrl=/ for the home page: going home is what happens anyway.
  const queryParams = state.url === '/' ? {} : { returnUrl: state.url };
  return router.createUrlTree(['/login'], { queryParams });
};

/** For /login, /forgot-password...: a signed-in user goes home instead of seeing the login form again. */
export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  return auth.isAuthenticated() ? inject(Router).createUrlTree(['/']) : true;
};

/**
 * Role check with canMatch, used on lazy routes: route data { roles: ['Admin'] }.
 * canMatch (not canActivate) means a User doesn't even DOWNLOAD the admin code: the route
 * "doesn't match" for them, so the lazy chunk is never fetched.
 */
export const roleGuard: CanMatchFn = (route: Route, segments: UrlSegment[]) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const roles = (route.data?.['roles'] ?? []) as Role[];

  if (!auth.isAuthenticated()) {
    const returnUrl = '/' + segments.map((s) => s.path).join('/');
    return router.createUrlTree(['/login'], { queryParams: { returnUrl } });
  }

  return auth.hasRole(roles) ? true : router.createUrlTree(['/not-permitted']);
};
