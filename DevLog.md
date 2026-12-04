# Dev log – frontend

## 2026-12-04 – foundations (tasks 28–36)

What got done, on branch `feature/foundations`:

- **28 setup**: PrimeNG 22 (Aura theme, indigo + slate), Transloco (English/Arabic), ESLint with Angular's
  accessibility rules, Prettier, SCSS, strict TypeScript and strict templates. Fonts (Inter + IBM Plex Sans
  Arabic) come from npm, not Google.
- **29 shell**: top bar with brand, nav, language switch, user menu, and a thin loading bar.
- **30 auth**: AuthService with signals. Access token in memory only, refresh token in an httpOnly cookie.
  Session comes back after a reload.
- **31 interceptors**: loading → error → auth. Auth adds the Bearer header, refreshes once on 401, retries.
  Error turns everything into one `ApiError` shape and shows toasts for 0/5xx.
- **32 guards**: authGuard, guestGuard, roleGuard (canMatch, so Users never download admin code),
  unsavedChangesGuard.
- **33 login page**, **34 forgot + reset password**, **35 server errors under fields**, **36 toasts**.
- Placeholder pages: dashboard, admin users, 404, 403.
- 24 unit tests (Vitest): auth refresh single-flight, interceptor retry, server errors, safe return URL.
- CI workflow: format check, lint, test, build.

Problems hit:
- `<p-message [text]>` is gone in PrimeNG 22: the text goes inside the tag now.
- "/" showed an empty login card: both route groups have path `''` and Angular picked the auth layout. Fixed by
  putting the shell group first.
- PrimeNG 22 needs a license key, otherwise it shows a red badge. Left a `primeLicense` setting to fill in.
- The user menu said "shell.signOut" for a moment after switching to Arabic: `translate()` ran before ar.json
  loaded. Fixed with `selectTranslate` (waits for the file).
