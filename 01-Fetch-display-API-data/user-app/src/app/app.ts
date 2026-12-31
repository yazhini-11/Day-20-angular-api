import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { UserService } from './user.service';
import { User } from './user.model';

type View = 'data' | 'loading' | 'error' | 'empty';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App implements OnInit {
  private readonly userService = inject(UserService);

  readonly users = signal<User[]>([]);
  private readonly loading = signal(false);
  private readonly failed = signal(false);
  private readonly preview = signal<View>('data');

  readonly buttons: { id: View; label: string }[] = [
    { id: 'data', label: 'Users' },
    { id: 'loading', label: 'Loading' },
    { id: 'error', label: 'Error' },
    { id: 'empty', label: 'Empty' },
  ];

  /** What is on screen: a previewed state, or the real state of the request. */
  readonly view = computed<View>(() => {
    if (this.preview() !== 'data') return this.preview();
    if (this.loading()) return 'loading';
    if (this.failed()) return 'error';
    return this.users().length ? 'data' : 'empty';
  });

  ngOnInit(): void {
    this.loadUsers();
  }

  show(view: View): void {
    this.preview.set(view);
    if (view === 'data' && this.failed()) this.loadUsers();
  }

  private loadUsers(): void {
    this.loading.set(true);
    this.failed.set(false);

    this.userService.getUsers().subscribe({
      next: (response) => {
        this.users.set(response.users ?? []);
        this.loading.set(false);
      },
      error: () => {
        this.failed.set(true);
        this.loading.set(false);
      },
    });
  }
}
