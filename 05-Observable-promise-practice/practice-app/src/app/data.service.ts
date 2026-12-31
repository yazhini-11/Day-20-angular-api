import { Injectable } from '@angular/core';
import { Observable, interval } from 'rxjs';
import { map, take } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class DataService {
  /** A Promise: starts immediately and settles once. */
  getPromise(fail: boolean): Promise<string> {
    return new Promise((resolve, reject) => {
      setTimeout(() => (fail ? reject(new Error('Server failed')) : resolve('User data')), 1000);
    });
  }

  /** An Observable: starts on subscribe and sends 1, 2, 3, 4 over time. */
  getObservable(fail: boolean): Observable<number> {
    return interval(700).pipe(
      take(4),
      map((i) => {
        if (fail && i === 2) throw new Error('Server failed');
        return i + 1;
      }),
    );
  }
}
