import { PRIME_LICENSE } from './prime-license';

// Production build. The app is served by the same site as the API (or behind the same reverse proxy),
// so the API lives at /api on the same origin.
export const environment = {
  production: true,
  apiUrl: '/api',
  defaultLanguage: 'en' as const,
  // PrimeNG 22+ needs a license key. It's in prime-license.ts (git-ignored, see scripts/ensure-prime-license.mjs).
  // Empty = the app still works, but PrimeNG shows an "Invalid PrimeUI License" badge in the corner.
  primeLicense: PRIME_LICENSE,
};
