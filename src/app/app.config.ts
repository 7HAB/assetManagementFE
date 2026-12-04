import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import {
  ApplicationConfig,
  ErrorHandler,
  inject,
  isDevMode,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter, withComponentInputBinding, withInMemoryScrolling } from '@angular/router';
import { TranslocoService, provideTransloco } from '@jsverse/transloco';
import { ConfirmationService, MessageService } from 'primeng/api';
import { providePrimeNG } from 'primeng/config';
import { firstValueFrom } from 'rxjs';

import { environment } from '../environments/environment';
import { routes } from './app.routes';
import { authInterceptor } from './core/auth/auth.interceptor';
import { AuthService } from './core/auth/auth.service';
import { GlobalErrorHandler } from './core/errors/global-error-handler';
import { errorInterceptor } from './core/http/error.interceptor';
import { loadingInterceptor } from './core/http/loading.interceptor';
import { LanguageService } from './core/i18n/language.service';
import { TranslocoHttpLoader } from './core/i18n/transloco-loader';
import { AppPreset } from './core/theme/app-preset';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: ErrorHandler, useClass: GlobalErrorHandler },

    // withComponentInputBinding: route params and query params arrive as component inputs (e.g. ?token= on reset).
    provideRouter(
      routes,
      withComponentInputBinding(),
      withInMemoryScrolling({ scrollPositionRestoration: 'top' }),
    ),

    // Interceptor order matters. Requests go through them top to bottom, responses bottom to top:
    //   loading (counts every call)
    //   error   (turns failures into ApiError, toasts 5xx, 403 -> page)
    //   auth    (adds the token; sees the raw 401 first and refreshes + retries before "error" ever sees it)
    provideHttpClient(
      withFetch(),
      withInterceptors([loadingInterceptor, errorInterceptor, authInterceptor]),
    ),

    providePrimeNG({
      // See environment.ts: without a key PrimeNG shows a license badge.
      license: environment.primeLicense || undefined,
      theme: {
        preset: AppPreset,
        options: {
          // Dark mode only when we add the class ourselves (later), not from the OS setting.
          darkModeSelector: '.app-dark',
          // PrimeNG styles in their own CSS layer, so our styles.scss always wins without !important.
          cssLayer: { name: 'primeng', order: 'theme, base, primeng, app' },
        },
      },
      ripple: true,
    }),
    MessageService,
    ConfirmationService,

    provideTransloco({
      config: {
        availableLangs: ['en', 'ar'],
        defaultLang: 'en',
        fallbackLang: 'en',
        reRenderOnLangChange: true, // switch language without reloading the page
        prodMode: !isDevMode(),
        missingHandler: { logMissingKey: isDevMode() },
      },
      loader: TranslocoHttpLoader,
    }),

    // Before the first screen: pick the language, and try to restore the session from the refresh cookie,
    // so a reload doesn't flash the login page for a user who is still signed in.
    // Also wait for the translation file, so the first screen never shows raw keys like "auth.login.title".
    provideAppInitializer(() => {
      const language = inject(LanguageService);
      language.init();
      return Promise.all([
        firstValueFrom(inject(TranslocoService).load(language.language())),
        firstValueFrom(inject(AuthService).restoreSession()),
      ]).then(() => undefined);
    }),
  ],
};
