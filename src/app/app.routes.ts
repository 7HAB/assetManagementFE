import { Routes } from '@angular/router';

import { authGuard, guestGuard, roleGuard } from './core/auth/auth.guards';
import { unsavedChangesGuard } from './core/guards/unsaved-changes.guard';

/**
 * Every page is lazy-loaded (loadComponent / loadChildren): the browser only downloads a page's code
 * the first time it's opened, so the first load stays small.
 */
export const routes: Routes = [
  // The app itself: shell with the top bar. Everything inside needs a signed-in user.
  // It comes FIRST on purpose: both groups have path '', and for "/" Angular takes the first one that fits.
  // If the auth layout came first, "/" would show an empty login card (it "fits" with no child page).
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./layout/shell/shell').then((m) => m.Shell),
    children: [
      {
        path: '',
        pathMatch: 'full',
        title: 'Dashboard',
        loadComponent: () => import('./features/home/home').then((m) => m.Home),
      },
      {
        // canMatch: a User never even downloads the admin code (see roleGuard).
        path: 'admin',
        canMatch: [roleGuard],
        data: { roles: ['Admin'] },
        loadChildren: () => import('./features/admin/admin.routes').then((m) => m.ADMIN_ROUTES),
      },
      {
        path: 'not-permitted',
        title: 'Not permitted',
        loadComponent: () =>
          import('./features/errors/not-permitted/not-permitted').then((m) => m.NotPermitted),
      },
    ],
  },

  // Pages for signed-out users: centred card layout.
  {
    path: '',
    loadComponent: () =>
      import('./features/auth/auth-layout/auth-layout').then((m) => m.AuthLayout),
    children: [
      {
        path: 'login',
        canActivate: [guestGuard],
        title: 'Sign in',
        loadComponent: () => import('./features/auth/login/login').then((m) => m.Login),
      },
      {
        path: 'forgot-password',
        canActivate: [guestGuard],
        title: 'Forgot password',
        loadComponent: () =>
          import('./features/auth/forgot-password/forgot-password').then((m) => m.ForgotPassword),
      },
      {
        path: 'reset-password',
        title: 'Reset password',
        canDeactivate: [unsavedChangesGuard],
        loadComponent: () =>
          import('./features/auth/reset-password/reset-password').then((m) => m.ResetPassword),
      },
    ],
  },

  {
    path: '**',
    title: 'Not found',
    loadComponent: () => import('./features/errors/not-found/not-found').then((m) => m.NotFound),
  },
];
