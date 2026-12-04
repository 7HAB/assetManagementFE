// `ng serve`. Calls go to /api on localhost:4200 and proxy.conf.json forwards them to the API on :5006.
// Same origin for the browser = the refresh cookie just works and no CORS preflight is needed.
export const environment = {
  production: false,
  apiUrl: '/api',
  defaultLanguage: 'en' as const,
  // PrimeNG 22+ needs a license key (free "Community" key for individuals/small teams: primeui.dev/licenses).
  // Empty = the app still works, but PrimeNG shows an "Invalid PrimeUI License" badge in the corner.
  primeLicense: '',
};
