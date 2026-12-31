import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, map, of, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { Employee, EmployeeInput, EmployeeResponse } from '../models/employee.model';

@Injectable({ providedIn: 'root' })
export class EmployeeService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/users`;
  private store = new BehaviorSubject<Employee[]>([]);
  readonly employees$ = this.store.asObservable();

  load() {
    return this.http.get<EmployeeResponse>(`${this.url}?limit=8`).pipe(tap((r) => {
      // same departments as the approved design
      const dept = ['Engineering', 'Support', 'Marketing', 'Accounting', 'Engineering', 'Support', 'Marketing', 'Accounting'];
      this.store.next(r.users.map((u, i) => ({ ...u, company: { ...u.company, department: dept[i] } })));
    }));
  }
  add(input: EmployeeInput) {
    const body = this.toBody(input);
    return this.http.post<Employee>(`${this.url}/add`, body).pipe(tap(() => {
      const id = Math.max(208, ...this.store.value.map((e) => e.id)) + 1;
      const image = `${environment.apiUrl}/icon/${encodeURIComponent(input.firstName)}/128`;
      this.store.next([{ ...body, id, image, isLocal: true }, ...this.store.value]);
    }));
  }
  update(old: Employee, input: EmployeeInput) {
    const body = this.toBody(input, old);
    // DummyJSON does not save new users, so they can only be changed locally
    const call$ = old.isLocal ? of(null) : this.http.put(`${this.url}/${old.id}`, body).pipe(map(() => null));
    return call$.pipe(tap(() => this.store.next(
      this.store.value.map((e) => (e.id === old.id ? { ...old, ...body } : e)))));
  }
  remove(emp: Employee) {
    const call$ = emp.isLocal ? of(null) : this.http.delete(`${this.url}/${emp.id}`).pipe(map(() => null));
    return call$.pipe(tap(() => this.store.next(this.store.value.filter((e) => e.id !== emp.id))));
  }
  private toBody(i: EmployeeInput, old?: Employee) {
    const { department, title, city, college, age, experience, passed, ...rest } = i;
    return {
      ...rest, age: Number(age), experience: Number(experience), passed: Number(passed), university: college,
      company: { ...old?.company, department, title },
      address: { address: '', state: '', country: '', ...old?.address, city },
    };
  }
}
