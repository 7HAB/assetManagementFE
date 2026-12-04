import { HttpContext, HttpContextToken } from '@angular/common/http';

/** Per-request flags the interceptors read. Set them with `{ context: silent() }` on a call. */

/** Don't show the loading bar (background calls, e.g. restoring the session at startup). */
export const SKIP_LOADING = new HttpContextToken<boolean>(() => false);

/** Don't show the generic error toast: the caller shows its own message (e.g. a form). */
export const SKIP_ERROR_TOAST = new HttpContextToken<boolean>(() => false);

export function silent(): HttpContext {
  return new HttpContext().set(SKIP_LOADING, true).set(SKIP_ERROR_TOAST, true);
}
