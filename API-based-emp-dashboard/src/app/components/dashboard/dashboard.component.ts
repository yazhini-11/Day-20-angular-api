import { AsyncPipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Observable, combineLatest, debounceTime, distinctUntilChanged, finalize, map, startWith } from 'rxjs';
import { Employee, EmployeeInput } from '../../models/employee.model';
import { EmployeeService } from '../../services/employee.service';
import { EmployeeDetailsComponent } from '../employee-details/employee-details.component';
import { EmployeeFormComponent } from '../employee-form/employee-form.component';
import { IntroComponent } from '../intro.component';
import { EmployeeListComponent } from '../employee-list/employee-list.component';

@Component({
  selector: 'app-dashboard',
  imports: [IntroComponent, AsyncPipe, ReactiveFormsModule, EmployeeListComponent, EmployeeDetailsComponent, EmployeeFormComponent],
  templateUrl: './dashboard.component.html',
  styles: `
    .app{display:flex;min-height:100vh}nav{width:180px;flex:none;background:#bae6fd;padding:16px;display:flex;flex-direction:column;gap:10px}
    main{flex:1;min-width:0;padding:24px}header{background:linear-gradient(120deg,#e0f6ff,#7dd3fc);text-align:center;padding:24px;border-radius:32px;color:#075985}
    .bar{display:flex;gap:8px;flex-wrap:wrap;margin:16px 0}.bar input{flex:1;min-width:220px}
    .toast{position:fixed;bottom:16px;left:50%;transform:translateX(-50%);color:#fff;background:#166b3a;padding:10px 20px;border-radius:99px;z-index:10}.toast.bad{background:#a8243f}
    @media(max-width:700px){.app{display:block}nav{width:auto;flex-direction:row}}`,
})
export class DashboardComponent implements OnInit {
  private service = inject(EmployeeService);
  view = signal<'home' | 'emp'>('home'); table = signal(false);
  sort = new FormControl('', { nonNullable: true });
  employees$ = this.service.employees$;
  search = new FormControl('', { nonNullable: true });
  gender = new FormControl('', { nonNullable: true });
  department = new FormControl('', { nonNullable: true });

  loading = signal(true); error = signal(''); busy = signal(false);
  toast = signal<{ text: string; bad: boolean } | null>(null);
  selected = signal<Employee | null>(null);
  editing = signal<Employee | null>(null);
  adding = signal(false);
  deleting = signal<Employee | null>(null);

  departments$ = this.service.employees$.pipe(
    map((list) => [...new Set(['Engineering', ...list.map((e) => e.company?.department ?? '')])].filter(Boolean).sort()));

  filtered$ = combineLatest([
    this.service.employees$,
    this.search.valueChanges.pipe(startWith(''), debounceTime(300), map((v) => v.trim().toLowerCase()), distinctUntilChanged()),
    this.gender.valueChanges.pipe(startWith('')),
    this.department.valueChanges.pipe(startWith('')),
    this.sort.valueChanges.pipe(startWith('')),
  ]).pipe(map(([list, q, g, d, s]) => list.filter((e) =>
    `${e.firstName} ${e.lastName} ${e.email}`.toLowerCase().includes(q) &&
    (!g || e.gender === g) && (!d || e.company?.department === d))
    .sort((a, b) => s === 'name' ? a.firstName.localeCompare(b.firstName)
      : s === 'department' ? (a.company?.department ?? '').localeCompare(b.company?.department ?? '') : 0)));

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true); this.error.set('');
    this.service.load().pipe(finalize(() => this.loading.set(false)))
      .subscribe({ error: (e: Error) => this.error.set(e.message) });
  }
  save(input: EmployeeInput) {
    const old = this.editing();
    const call$: Observable<unknown> = old ? this.service.update(old, input) : this.service.add(input);
    this.run(call$, old ? 'Employee updated' : 'Employee added', () => { this.closeForm(); this.view.set('emp'); });
  }
  confirmDelete(e: Employee) {
    this.run(this.service.remove(e), 'Employee deleted', () => this.deleting.set(null));
  }
  closeForm() { this.adding.set(false); this.editing.set(null); }

  private run(call$: Observable<unknown>, success: string, done: () => void) {
    this.busy.set(true);
    call$.pipe(finalize(() => this.busy.set(false))).subscribe({
      next: () => { done(); this.notify(success); },
      error: (e: Error) => this.notify(e.message, true),
    });
  }
  private notify(text: string, bad = false) {
    const t = { text, bad };
    this.toast.set(t);
    setTimeout(() => { if (this.toast() === t) this.toast.set(null); }, 3000);
  }
}
