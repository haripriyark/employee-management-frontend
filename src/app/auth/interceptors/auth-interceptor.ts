import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth-service';
import { catchError, switchMap, throwError } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const publicUrls = [
    '/api/auth/login',
    '/api/auth/register',
    '/api/auth/refresh'
  ];
  const isPublicUrl = publicUrls.some(url =>
    req.url.includes(url)
  )

  if (isPublicUrl) {
    return next(req);
  }

  const token = authService.getAccessToken();
  if (!token) {
    return next(req);
  }
  // attach token in req authorization headers (Bearer token)
  const authRequest = req.clone({
    setHeaders: {
      Authorization: `Bearer ${token}`
    }
  });
  return next(authRequest).pipe(
    catchError(error => {
      if (error.status === 401) {
        console.log("Access token expired. Trying refresh...");
        return authService.refreshToken().pipe(
          switchMap(res => {
            authService.saveTokens(res.accessToken, res.refreshToken);
            const newRequest = authRequest.clone({
              setHeaders: {
                Authorization: `Bearer ${res.accessToken}`
              }
            });
            return next(newRequest)
          }),
          catchError(error => {
            authService.handleSessionExpired();
            return throwError(() => error);
          })
        );
      }
      return throwError(() => error);
    })
  );

};
