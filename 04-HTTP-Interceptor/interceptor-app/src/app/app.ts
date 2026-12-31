import { Component, inject, signal } from '@angular/core';
import { Subscription } from 'rxjs';
import { ErrorMessageService } from './error-message.service';
import { UserService } from './user.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  private readonly users = inject(UserService);
  readonly report = inject(ErrorMessageService);

  readonly cases = [
    { label: 'Successful request', url: 'https://dummyjson.com/users?limit=5', failure: '' },
    { label: '404 Not found', url: 'https://dummyjson.com/users/99999', failure: 'User could not be loaded.' },
    { label: '500 Server error', url: 'https://dummyjson.com/http/500', failure: 'Something broke while loading. Please retry.' },
    { label: 'No network', url: 'https://offline.invalid/users', failure: 'Loading stopped because there is no connection.' },
  ];

  readonly result = signal('Waiting.');
  readonly failed = signal<string | null>(null);
  private current?: Subscription;

  run(url: string): void {
    const test = this.cases.find((c) => c.url === url)!;
    this.current?.unsubscribe();
    this.failed.set(null);
    this.result.set('Loading…');

    this.current = this.users.get(url).subscribe({
      next: () => this.result.set('Request succeeded. The data reached the component.'),
      // The component still gets the error after the interceptor has seen it
      error: () => {
        this.result.set(test.failure);
        this.failed.set(url);
      },
    });
  }
}
