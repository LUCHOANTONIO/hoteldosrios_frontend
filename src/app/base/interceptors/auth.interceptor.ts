import {HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AppService } from '../services/local/app.service';
import { AuthService } from '../services/auth.service';
import { AlertService } from '../services/local/alert.service';


export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const appService = inject(AppService);
  const authService = inject(AuthService);
  const alertService = inject(AlertService);
  const isLoginRequest = req.url.includes('/auth/login');
  const isLogoutRequest = req.url.includes('/auth/logout');

  let cloneReq = req;
  const access_token = appService.token?.access_token;
  if (access_token && !isLoginRequest) {
    cloneReq = req.clone({
      setHeaders: {
        Authorization: 'Bearer ' + access_token,
        rol_id: (appService.session?.ROL_ID ?? 0).toString()
      }
    });
  }

  return next(cloneReq).pipe(
    catchError((err: any) => {
      // Las respuestas de error en /auth/login las maneja directamente LoginComponent
      if (isLoginRequest) {
        return throwError(() => err);
      }

      if (err instanceof HttpErrorResponse) {
        if (err.status === 422) {
          alertService.show(err.error?.errors ?? 'Datos inválidos', { type: 'info' });
          return throwError(() => err);
        }

        if (err.status === 401) {
          if (isLogoutRequest) {
            return throwError(() => err);
          }

          const currentToken = appService.token?.access_token;
          if (currentToken && currentToken !== access_token) {
            const cloneRequestNew = cloneReq.clone({
              setHeaders: {
                Authorization: 'Bearer ' + currentToken
              }
            });
            return next(cloneRequestNew).pipe(
              catchError((error: any) => {
                if (error instanceof HttpErrorResponse && error.status === 401) {
                  authService.triggerAuthChange(false);
                  appService.clear();
                  router.navigate(['/login']);
                }
                return throwError(() => error);
              })
            );
          }

          authService.triggerAuthChange(false);
          appService.clear();
          router.navigate(['/login']);
        } else {
          const msg =
            err.error?.message ||
            err.error?.error ||
            (err.status === 0
              ? 'No se pudo conectar con el servidor. Verifique su conexión a internet.'
              : err.statusText) ||
            `Error del servidor (${err.status})`;
          alertService.show(msg, { type: 'error' });
        }
      } else {
        const msg = err?.message || 'Ocurrió un error inesperado';
        alertService.show(msg, { type: 'error' });
        console.error('Ocurrio un error:', err);
      }

      return throwError(() => err);
    })
  );
};
