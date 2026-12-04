import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { errorInterceptor } from '../http/error.interceptor';
import { NotificationService } from '../notifications/notification.service';
import { AuthResponse } from './auth.models';
import { AuthService } from './auth.service';

const response = (token: string): AuthResponse => ({
  accessToken: token,
  accessTokenExpiresAt: new Date(Date.now() + 15 * 60_000).toISOString(),
  user: { id: 1, username: 'admin', email: 'admin@test', role: 'Admin', employeeId: null },
});

describe('AuthService', () => {
  let auth: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        // errorInterceptor turns failures into ApiError, like in the real app.
        provideHttpClient(withInterceptors([errorInterceptor])),
        provideHttpClientTesting(),
        provideRouter([{ path: '**', children: [] }]), // signOut navigates to /login
        { provide: NotificationService, useValue: { apiError: () => undefined } },
      ],
    });
    auth = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify()); // fails the test if an unexpected request was made

  it('login stores the user and token in memory', () => {
    auth.login({ usernameOrEmail: 'admin', password: 'x' }).subscribe();
    http.expectOne('/api/auth/login').flush(response('t1'));

    expect(auth.isAuthenticated()).toBe(true);
    expect(auth.isAdmin()).toBe(true);
    expect(auth.token()).toBe('t1');
  });

  it('three callers refreshing at once make ONE /refresh call and all get the new token', () => {
    const tokens: string[] = [];

    auth.refresh().subscribe((t) => tokens.push(t));
    auth.refresh().subscribe((t) => tokens.push(t));
    auth.refresh().subscribe((t) => tokens.push(t));

    // expectOne throws if there were 2 or 3 requests.
    http.expectOne('/api/auth/refresh').flush(response('fresh'));

    expect(tokens).toEqual(['fresh', 'fresh', 'fresh']);
  });

  it('after a refresh finishes, the next refresh makes a new call', () => {
    auth.refresh().subscribe();
    http.expectOne('/api/auth/refresh').flush(response('a'));

    auth.refresh().subscribe();
    http.expectOne('/api/auth/refresh').flush(response('b'));

    expect(auth.token()).toBe('b');
  });

  it('a 401 from refresh ends the session', () => {
    auth.login({ usernameOrEmail: 'admin', password: 'x' }).subscribe();
    http.expectOne('/api/auth/login').flush(response('t1'));

    auth.refresh().subscribe({ error: () => undefined });
    http.expectOne('/api/auth/refresh').flush(null, { status: 401, statusText: 'Unauthorized' });

    expect(auth.isAuthenticated()).toBe(false);
    expect(auth.token()).toBeNull();
  });

  it('a network error during refresh does NOT sign out (the API may just be restarting)', () => {
    auth.login({ usernameOrEmail: 'admin', password: 'x' }).subscribe();
    http.expectOne('/api/auth/login').flush(response('t1'));

    auth.refresh().subscribe({ error: () => undefined });
    http.expectOne('/api/auth/refresh').error(new ProgressEvent('error'));

    expect(auth.isAuthenticated()).toBe(true);
  });

  it('restoreSession never fails, even with no cookie', () => {
    let done = false;
    auth.restoreSession().subscribe({ complete: () => (done = true) });
    http.expectOne('/api/auth/refresh').flush(null, { status: 401, statusText: 'Unauthorized' });

    expect(done).toBe(true);
    expect(auth.isAuthenticated()).toBe(false);
  });
});
