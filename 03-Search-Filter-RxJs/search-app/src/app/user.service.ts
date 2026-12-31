import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { User, UserResponse } from './user.model';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly http = inject(HttpClient);

  /** Matches first name, last name, email and username. An empty term returns everyone. */
  updateUser(user: User): Observable<User> {
    const { id, firstName, lastName, email, phone } = user;
    return this.http.put<User>(`https://dummyjson.com/users/${id}`, { firstName, lastName, email, phone });
  }

  /** Search */
  searchUsers(term: string): Observable<UserResponse> {
    return this.http.get<UserResponse>('https://dummyjson.com/users/search', {
      params: { q: term, limit: 0 },
    });
  }
}
