import { Injectable, signal } from '@angular/core';

/** Holds what the interceptor reports, so the page can show it. */
@Injectable({ providedIn: 'root' })
export class ErrorMessageService {
  readonly header = signal('');
  readonly log = signal<string[]>([]);
  readonly message = signal('');
}
