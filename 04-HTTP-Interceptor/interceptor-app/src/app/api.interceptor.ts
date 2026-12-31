import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject, isDevMode } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { ErrorMessageService } from './error-message.service';

export const apiInterceptor: HttpInterceptorFn = (req, next) => {
  const report = inject(ErrorMessageService);

  // 1. Add a common header (never put real tokens or passwords here)
  const request = req.clone({ setHeaders: { 'X-App-Name': 'angular-internship' } });
  report.header.set(`X-App-Name: ${request.headers.get('X-App-Name')}`);
  report.message.set('');

  // 2. Log the method and URL during development
  if (isDevMode()) {
    const line = `[HTTP] ${request.method} ${request.urlWithParams}`;
    console.log(line);
    report.log.update((lines) => [line, ...lines].slice(0, 4));
  }

  // 3. Handle common errors in one place
  return next(request).pipe(
    catchError((error: HttpErrorResponse) => {
      report.message.set(describe(error.status));
      // 4. Re-throw so the caller can still handle it
      return throwError(() => error);
    }),
  );
};

function describe(status: number): string {
  if (status === 0) return 'Cannot reach the server. Check your connection.';
  if (status === 401 || status === 403) return 'You do not have permission to do this.';
  if (status === 404) return 'The requested item was not found.';
  if (status >= 500) return 'The server had a problem. Try again later.';
  return `The request failed (status ${status}).`;
}
