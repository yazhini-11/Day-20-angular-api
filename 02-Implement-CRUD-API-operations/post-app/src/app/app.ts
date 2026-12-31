import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Observable, throwError } from 'rxjs';
import { PostService } from './post.service';
import { NewPost, Post } from './post.model';

type Mode = 'POST' | 'PUT' | 'PATCH';

@Component({
  selector: 'app-root',
  imports: [FormsModule],
  templateUrl: './app.html',
})
export class App implements OnInit {
  private readonly api = inject(PostService);

  readonly posts = signal<Post[]>([]);
  readonly loading = signal(true);
  readonly loadFailed = signal(false);
  readonly busy = signal(false);
  readonly intro = signal(true);
  readonly message = signal({ text: '', bad: false });
  readonly confirmId = signal<number | null>(null);

  mode: Mode = 'POST';
  editing: Post | null = null;
  field: 'title' | 'body' = 'title';
  form = { title: '', body: '', userId: null as number | null };
  simulateFail = false;

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.loadFailed.set(false);
    this.api.getPosts().subscribe({
      next: (res) => {
        this.posts.set(res.posts);
        this.loading.set(false);
        this.say('GET: posts loaded.');
        setTimeout(() => this.intro.set(false), 1200);
      },
      error: () => {
        this.loading.set(false);
        this.loadFailed.set(true);
        this.say('GET request failed.', true);
      },
    });
  }

  edit(mode: 'PUT' | 'PATCH', post: Post): void {
    this.mode = mode;
    this.editing = post;
    this.field = 'title';
    this.form = { title: post.title, body: post.body, userId: post.userId };
    this.confirmId.set(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  reset(): void {
    this.mode = 'POST';
    this.editing = null;
    this.form = { title: '', body: '', userId: null };
  }

  save(): void {
    const title = this.form.title.trim();
    const body = this.form.body.trim();
    const userId = Number(this.form.userId);
    const patch = this.mode === 'PATCH';
    const missing = patch
      ? !(this.field === 'title' ? title : body)
      : !title || !body || !Number.isInteger(userId) || userId < 1;
    if (missing) {
      this.say('Fill in every field. User ID must be 1 or more.', true);
      return;
    }

    const data: NewPost = { title, body, userId };
    const target = this.editing;

    if (!target) {
      this.run('POST', this.api.createPost(data), (created) => {
        // DummyJSON gives every new post the same ID, so pick a unique one
        const id = Math.max(created.id, ...this.posts().map((p) => p.id + 1));
        this.posts.update((list) => [{ ...data, id, local: true }, ...list]);
        this.reset();
        this.highlight(id);
        return 'POST: post created.';
      });
      return;
    }

    const change: Partial<NewPost> = patch
      ? this.field === 'title' ? { title } : { body }
      : data;
    const mode = this.mode;
    const request = patch
      ? this.api.patchPost(target.id, change)
      : this.api.updatePost(target.id, data);

    this.run(mode, request, () => {
      this.posts.update((list) => list.map((p) => (p.id === target.id ? { ...p, ...change } : p)));
      this.reset();
      this.highlight(target.id);
      return `${mode}: post ${target.id} updated.`;
    }, target);
  }

  remove(post: Post): void {
    if (this.confirmId() !== post.id) {
      this.confirmId.set(post.id);
      return;
    }
    this.confirmId.set(null);
    this.run('DELETE', this.api.deletePost(post.id), () => {
      this.posts.update((list) => list.filter((p) => p.id !== post.id));
      if (this.editing?.id === post.id) this.reset();
      return `DELETE: post ${post.id} deleted.`;
    }, post);
  }

  /** Sends one request and shows the success or failure message. */
  private run(method: string, request: Observable<Post>, done: (res: Post) => string, target?: Post): void {
    let source = request;
    if (this.simulateFail) {
      source = throwError(() => new Error('Simulated failure'));
    } else if (target?.local) {
      // The server never stored this post and would answer 404, so change it here only
      this.say(`${done(target)} (This new post exists only in your browser.)`);
      return;
    }

    this.busy.set(true);
    source.subscribe({
      next: (res) => {
        this.busy.set(false);
        this.say(done(res));
      },
      error: () => {
        this.busy.set(false);
        this.say(`${method} request failed. Nothing was changed.`, true);
      },
    });
  }

  private say(text: string, bad = false): void {
    this.message.set({ text, bad });
  }

  private highlight(id: number): void {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setTimeout(() =>
      document.getElementById(`post-${id}`)?.animate(
        [{ scale: 0.85 }, { scale: 1.04 }, { scale: 1 }],
        { duration: 450, easing: 'ease-out' },
      ),
    );
  }
}
