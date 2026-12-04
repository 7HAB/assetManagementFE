import { safeReturnUrl } from './return-url';

describe('safeReturnUrl', () => {
  it('keeps a path inside the app', () => {
    expect(safeReturnUrl('/admin/users?page=2')).toBe('/admin/users?page=2');
  });

  it.each([undefined, null, ''])('goes home when there is nothing (%s)', (url) => {
    expect(safeReturnUrl(url)).toBe('/');
  });

  // These would send the user to another site after login (open redirect).
  it.each(['https://evil.com', '//evil.com', '/\\evil.com', 'javascript:alert(1)', 'admin'])(
    'refuses %s',
    (url) => {
      expect(safeReturnUrl(url)).toBe('/');
    },
  );
});
