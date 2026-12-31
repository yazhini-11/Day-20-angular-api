import { AsyncPipe } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { EMPTY, Observable, Subscription, of } from 'rxjs';
import { catchError, filter, map, scan, tap } from 'rxjs/operators';
import { DataService } from './data.service';

@Component({
  selector: 'app-root',
  imports: [AsyncPipe],
  templateUrl: './app.html',
})
export class App {
  private readonly data = inject(DataService);

  readonly promiseLog = signal<string[]>([]);
  readonly subscribeLog = signal<string[]>([]);
  readonly values$ = signal<Observable<number[]>>(EMPTY);
  private subscription?: Subscription;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.subscription?.unsubscribe());
  }

  async runPromise(fail: boolean): Promise<void> {
    this.promiseLog.set(['Created, so it starts now']);
    try {
      const value = await this.data.getPromise(fail);
      this.add(this.promiseLog, `Resolved: ${value}`);
    } catch (error) {
      this.add(this.promiseLog, `Rejected: ${(error as Error).message}`);
    } finally {
      this.add(this.promiseLog, 'Finished');
    }
  }

  // 1. Receive values with subscribe()
  subscribeTo(fail: boolean): void {
    this.stop();
    this.subscribeLog.set(['Subscribed, so it starts now']);
    this.subscription = this.data
      .getObservable(fail)
      .pipe(
        tap((n) => this.add(this.subscribeLog, `tap(): saw ${n}`)),
        filter((n) => n % 2 === 0), // keep even numbers
        map((n) => n * 10),
        catchError((error: Error) => {
          this.add(this.subscribeLog, `catchError(): ${error.message}, using -1`);
          return of(-1);
        }),
      )
      .subscribe({
        next: (value) => this.add(this.subscribeLog, `next: ${value}`),
        complete: () => this.add(this.subscribeLog, 'Complete'),
      });
  }

  stop(): void {
    if (this.subscription && !this.subscription.closed) {
      this.subscription.unsubscribe();
      this.add(this.subscribeLog, 'Unsubscribed: no more values');
    }
  }

  // 2. Let the async pipe in the template do the subscribing
  showWithAsync(fail: boolean): void {
    this.values$.set(
      this.data.getObservable(fail).pipe(
        filter((n) => n % 2 === 0),
        map((n) => n * 10),
        catchError(() => of(-1)),
        scan((all, n) => [...all, n], [] as number[]),
      ),
    );
  }

  private add(log: typeof this.promiseLog, line: string): void {
    log.update((lines) => [...lines, line]);
  }
}
