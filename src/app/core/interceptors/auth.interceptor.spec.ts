import { HTTP_INTERCEPTORS, HttpClient, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { environment } from 'src/environments/environment';
import { AlertService } from '../services/alert.service';
import { AuthInterceptor } from './auth.interceptor';

describe('AuthInterceptor CSRF recovery', () => {
  const authUrl = `${environment.apiUrl}/api/auth`;
  const loginUrl = `${authUrl}/login`;
  const csrfError = { message: 'CSRF token missing or invalid' };
  const forbidden = { status: 403, statusText: 'Forbidden' };
  let http: HttpClient;
  let controller: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting(),
        { provide: AlertService, useValue: {} },
        { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true },
      ],
    });
    http = TestBed.inject(HttpClient);
    controller = TestBed.inject(HttpTestingController);
  });

  afterEach(() => controller.verify());

  it('uses first-party cookies for production login, refresh and logout', () => {
    const production = environment.production;
    try {
      environment.production = true;
      for (const action of ['login', 'refresh', 'logout']) {
        http.post(`${authUrl}/${action}`, {}).subscribe();
        if (action === 'login') {
          const csrf = controller.expectOne('/api/auth/csrf');
          expect(csrf.request.withCredentials).toBeTrue();
          csrf.flush({ csrfToken: 'current' });
        }
        const post = controller.expectOne(`/api/auth/${action}`);
        expect(post.request.withCredentials).toBeTrue();
        expect(post.request.headers.get('X-CSRF-Token')).toBe('current');
        post.flush({});
      }
    } finally {
      environment.production = production;
    }
  });

  it('fetches a fresh token and retries the rejected login', () => {
    const onSuccess = jasmine.createSpy('onSuccess');
    const body = { email: 'pet@example.com', password: 'test-password' };
    http.post(loginUrl, body).subscribe(onSuccess);

    controller.expectOne(`${authUrl}/csrf`).flush({ csrfToken: 'stale' });
    const first = controller.expectOne(loginUrl);
    expect(first.request.headers.get('X-CSRF-Token')).toBe('stale');
    first.flush(csrfError, forbidden);

    const csrf = controller.expectOne(`${authUrl}/csrf`);
    expect(csrf.request.withCredentials).toBeTrue();
    csrf.flush({ csrfToken: 'fresh' });
    const retry = controller.expectOne(loginUrl);
    expect(retry.request.headers.get('X-CSRF-Token')).toBe('fresh');
    expect(retry.request.withCredentials).toBeTrue();
    expect(retry.request.body).toEqual(body);
    retry.flush({});
    expect(onSuccess).toHaveBeenCalledOnceWith({});
  });

  it('returns the error after a second CSRF rejection', () => {
    const onError = jasmine.createSpy('onError');
    http.post(loginUrl, {}).subscribe({ error: onError });

    controller.expectOne(`${authUrl}/csrf`).flush({ csrfToken: 'first' });
    controller.expectOne(loginUrl).flush(csrfError, forbidden);
    controller.expectOne(`${authUrl}/csrf`).flush({ csrfToken: 'second' });
    controller.expectOne(loginUrl).flush(csrfError, forbidden);

    expect(onError).toHaveBeenCalledTimes(1);
  });

  it('does not retry an unrelated forbidden response', () => {
    const onError = jasmine.createSpy('onError');
    http.post(loginUrl, {}).subscribe({ error: onError });

    controller.expectOne(`${authUrl}/csrf`).flush({ csrfToken: 'current' });
    controller.expectOne(loginUrl).flush({ message: 'A permitted Origin header is required' }, forbidden);

    expect(onError).toHaveBeenCalledTimes(1);
  });
});
