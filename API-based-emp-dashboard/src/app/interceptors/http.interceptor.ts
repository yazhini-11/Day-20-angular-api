import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
export const httpInterceptor: HttpInterceptorFn = (req, next) => {
  console.log(`[HTTP] ${req.method} ${req.urlWithParams}`);
  return next(req.clone({ setHeaders: { 'X-App-Name': 'employee-dashboard' } })).pipe(
    catchError((e: HttpErrorResponse) => {
      const msg = e.status === 0 ? 'No network connection.' : `Request failed (${e.status}).`;
      return throwError(() => new Error(msg));
    }),
  );
};
