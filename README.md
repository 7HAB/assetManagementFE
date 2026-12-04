# Asset Management – frontend

Angular 22 + PrimeNG 22. Talks to the API in the `AssetManagement` repo.

## Run it (Windows cmd)

1. Start the API first (from the backend folder):
   ```cmd
   dotnet run --project AssetManagement.API --urls http://localhost:5006
   ```
2. Then the frontend (from this folder):
   ```cmd
   npm install
   npm start
   ```
3. Open http://localhost:4200 and sign in with a demo user:
   - `admin` / `Admin@12345` (Admin)
   - `user` / `User@12345` (User)

`npm start` uses `proxy.conf.json`: the browser calls `http://localhost:4200/api/...` and Angular's dev server
passes it on to the API on port 5006. So for the browser it's all one site: the refresh cookie just works and
there's no CORS.

## Commands

| What | Command |
| --- | --- |
| dev server | `npm start` |
| unit tests (Vitest) | `npm test` |
| lint (ESLint + Angular a11y rules) | `npm run lint` |
| format all files (Prettier) | `npm run format` |
| production build | `npm run build` → `dist/` |

## PrimeNG license

PrimeNG 22 needs a license key. It lives in `src/environments/prime-license.ts`, which is **git-ignored**, so
the key never goes into the repo. `npm install` creates that file with an empty key if it's missing
(`scripts/ensure-prime-license.mjs`). With an empty key the app works, but a red "Invalid PrimeUI License"
badge shows in the corner. Paste your key between the quotes in that file.

## Folders

```
src/app/
  core/        app-wide services, one of each (auth, http interceptors, i18n, errors, theme)
  shared/      small reusable bits used by many pages (field error, page header, empty state, *appHasRole)
  layout/      the shell (top bar + page area) for signed-in pages
  features/    one folder per area: auth, home, admin, errors. Each page is lazy-loaded.
public/i18n/   en.json, ar.json (translations)
```

## How the main pieces work

- **Sign-in**: the access token lives only in memory (AuthService). The refresh token is an httpOnly cookie that
  JavaScript can't read. On reload, the app calls `/api/auth/refresh` once to get a new access token.
- **Expired token**: `auth.interceptor.ts` catches the 401, refreshes once (shared by every request that failed
  at the same time), and retries the request.
- **Errors**: `error.interceptor.ts` turns every error into one `ApiError` shape. API down / 500 → toast with a
  reference id (the same id is in the API logs). 403 → "not permitted" page. 400 → errors shown under the fields.
- **Roles**: `roleGuard` on routes, `*appHasRole` in templates. Only for the UI: the API checks every call anyway.
- **Arabic**: the language button switches the text and sets `<html dir="rtl">`. CSS uses logical properties
  (`margin-inline-start`, not `margin-left`) so the layout flips by itself.
