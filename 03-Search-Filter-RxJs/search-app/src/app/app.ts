import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Subject, merge, of } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, map, startWith, switchMap } from 'rxjs/operators';
import { UserService } from './user.service';
import { User } from './user.model';

interface SearchState {
  status: 'loading' | 'done' | 'error';
  users: User[];
}

@Component({
  selector: 'app-root',
  imports: [ReactiveFormsModule, FormsModule],
  templateUrl: './app.html',
})
export class App {
  private readonly api = inject(UserService);
  private readonly retry$ = new Subject<void>();

  readonly search = new FormControl('', { nonNullable: true });

  private readonly term$ = this.search.valueChanges.pipe(
    startWith(''),
    map((value) => value.trim().toLowerCase()),
    debounceTime(400), // wait until typing pauses
    distinctUntilChanged(), // skip a term that was just searched
  );

  readonly state = toSignal(
    merge(this.term$, this.retry$.pipe(map(() => this.search.value.trim().toLowerCase()))).pipe(
      // a new term unsubscribes from the previous request, which cancels it
      switchMap((term) =>
        this.api.searchUsers(term).pipe(
          map((res): SearchState => ({ status: 'done', users: res.users })),
          // catch here, inside switchMap, so one failure does not stop future searches
          catchError(() => of<SearchState>({ status: 'error', users: [] })),
          startWith<SearchState>({ status: 'loading', users: [] }),
        ),
      ),
    ),
    { initialValue: { status: 'loading', users: [] } as SearchState },
  );

  private readonly edits = signal<Record<number, User>>({});
  /** Search results with any saved edits applied. */
  readonly users = computed(() => this.state().users.map((u) => this.edits()[u.id] ?? u));

  readonly selected = signal<User | null>(null);
  readonly editing = signal(false);
  readonly saveError = signal('');
  draft = { firstName: '', lastName: '', email: '', phone: '' };

  open(user: User, edit: boolean, dialog: HTMLDialogElement): void {
    this.selected.set(user);
    this.editing.set(edit);
    this.saveError.set('');
    const { firstName, lastName, email, phone } = user;
    this.draft = { firstName, lastName, email, phone };
    dialog.showModal();
  }

  save(dialog: HTMLDialogElement): void {
    const user = this.selected();
    if (!user) return;
    if (Object.values(this.draft).some((v) => !v.trim()) || !this.draft.email.includes('@')) {
      this.saveError.set('Fill in every field with a valid email.');
      return;
    }
    const updated: User = { ...user, ...this.draft };
    this.api.updateUser(updated).subscribe({
      next: () => {
        // DummyJSON does not keep changes, so remember them here
        this.edits.update((all) => ({ ...all, [user.id]: updated }));
        dialog.close();
      },
      error: () => this.saveError.set('Could not save. Try again.'),
    });
  }

  retry(): void {
    this.retry$.next();
  }
}
