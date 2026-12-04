import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { errorInterceptor } from '../http/error.interceptor';
import { NotificationService } from '../notifications/notification.service';
import { authInterceptor } from './auth.interceptor';
import { AuthResponse } from './auth.models';
import { AuthService } from './auth.service';

const response = (token: string): AuthResponse => ({
  accessToken: token,
  accessTokenExpiresAt: new Date().toISOString(),
  user: { id: 1, username: 'user', email: 'user@test', role: 'User', employeeId: null },
});

describe('authInterceptor', () => {
  let client: HttpClient;
  let http: HttpTestingController;
  let auth: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        // Same order as app.config.ts (loading left out: not needed here).
        provideHttpClient(withInterceptors([errorInterceptor, authInterceptor])),
        provideHttpClientTesting(),
        provideRouter([{ path: '**', children: [] }]), // signOut navigates to /login
        { provide: NotificationService, useValue: { apiError: () => undefined } },
      ],
    });
    client = TestBed.inject(HttpClient);
    http = TestBed.inject(HttpTestingController);
    auth = TestBed.inject(AuthService);

    auth.login({ usernameOrEmail: 'user', password: 'x' }).subscribe();
    http.expectOne('/api/auth/login').flush(response('old'));
  });

  afterEach(() => http.verify());

  it('adds the bearer token to API calls', () => {
    client.get('/api/assets').subscribe();

    expect(http.expectOne('/api/assets').request.headers.get('Authorization')).toBe('Bearer old');
  });

  it('never sends the token to another site', () => {
    client.get('https://example.com/data').subscribe();

    expect(http.expectOne('https://example.com/data').request.headers.has('Authorization')).toBe(
      false,
    );
  });

  it('on 401: refreshes once, then retries with the new token', () => {
    let body: unknown;
    client.get('/api/assets').subscribe((b) => (body = b));

    http.expectOne('/api/assets').flush(null, { status: 401, statusText: 'Unauthorized' });
    http.expectOne('/api/auth/refresh').flush(response('new'));

    const retry = http.expectOne('/api/assets');
    expect(retry.request.headers.get('Authorization')).toBe('Bearer new');
    retry.flush({ ok: true });

    expect(body).toEqual({ ok: true });
  });

  it('two calls failing together share one refresh', () => {
    client.get('/api/a').subscribe();
    client.get('/api/b').subscribe();

    http.expectOne('/api/a').flush(null, { status: 401, statusText: 'Unauthorized' });
    http.expectOne('/api/b').flush(null, { status: 401, statusText: 'Unauthorized' });
    http.expectOne('/api/auth/refresh').flush(response('new'));

    http.expectOne('/api/a').flush({});
    http.expectOne('/api/b').flush({});
  });

  it('when the refresh is refused too, signs out', () => {
    client.get('/api/assets').subscribe({ error: () => undefined });

    http.expectOne('/api/assets').flush(null, { status: 401, statusText: 'Unauthorized' });
    http.expectOne('/api/auth/refresh').flush(null, { status: 401, statusText: 'Unauthorized' });

    expect(auth.isAuthenticated()).toBe(false);
  });
});
