import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { NewPost, Post, PostResponse } from './post.model';

@Injectable({ providedIn: 'root' })
export class PostService {
  private readonly http = inject(HttpClient);
  private readonly url = 'https://dummyjson.com/posts';

  // GET: limit=0 returns every post
  getPosts(): Observable<PostResponse> {
    return this.http.get<PostResponse>(`${this.url}?limit=0`);
  }

  // POST: DummyJSON creates posts at /posts/add
  createPost(post: NewPost): Observable<Post> {
    return this.http.post<Post>(`${this.url}/add`, post);
  }

  // PUT: replace the post's fields
  updatePost(id: number, post: NewPost): Observable<Post> {
    return this.http.put<Post>(`${this.url}/${id}`, post);
  }

  // PATCH: send only the title or the body
  patchPost(id: number, change: Partial<Pick<Post, 'title' | 'body'>>): Observable<Post> {
    return this.http.patch<Post>(`${this.url}/${id}`, change);
  }

  // DELETE
  deletePost(id: number): Observable<Post> {
    return this.http.delete<Post>(`${this.url}/${id}`);
  }
}
