import { Injectable } from '@angular/core';
import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Observable, catchError, switchMap, throwError } from 'rxjs';
import { environment } from 'src/environments/environment';
import { isCsrfError, UserService } from '../services/auth.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(private userService: UserService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const apiUrl = environment.apiUrl.replace(/\/$/, '');
    if (!req.url.startsWith(apiUrl + '/api/')) {
      return next.handle(req);
    }

    // Netlify proxies API calls so session and CSRF cookies stay first-party.
    const credentialledRequest = req.clone({
      url: environment.production ? req.url.slice(apiUrl.length) : req.url,
      withCredentials: true
    });
    const isAuthEndpoint = /\/api\/auth\/(login|register|refresh|logout|forgot-password|reset-password)$/.test(req.url);
    const isMutation = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method);

    const sendWithCsrf = (csrfToken: string) => next.handle(credentialledRequest.clone({
      setHeaders: { 'X-CSRF-Token': csrfToken }
    }));
    const sendMutation = (csrfToken: string) => sendWithCsrf(csrfToken).pipe(
      catchError((error) => {
        if (!isCsrfError(error)) return throwError(() => error);

        this.userService.invalidateCsrfToken(csrfToken);
        return this.userService.getCsrfToken().pipe(switchMap(sendWithCsrf));
      })
    );
    const send = () => isMutation
      ? this.userService.getCsrfToken().pipe(switchMap(sendMutation))
      : next.handle(credentialledRequest);

    return send().pipe(
      catchError((error) => {
        if (error.status !== 401 || isAuthEndpoint) {
          return throwError(() => error);
        }

        return this.userService.refreshSession().pipe(
          switchMap(send),
          catchError((refreshError) => {
            this.userService.clearLocalSession();
            return throwError(() => refreshError);
          })
        );
      })
    );
  }
}
