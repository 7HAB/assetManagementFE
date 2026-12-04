/**
 * Where to go after signing in, from ?returnUrl=...
 * Only a path inside this app is allowed. "//evil.com" or "https://evil.com" would turn our login page
 * into a redirect to someone else's site (an "open redirect", used in phishing), so anything that
 * doesn't start with a single "/" goes home instead.
 */
export function safeReturnUrl(url: string | null | undefined): string {
  if (!url || !url.startsWith('/') || url.startsWith('//') || url.startsWith('/\\')) {
    return '/';
  }
  return url;
}
