import { AsyncPipe } from '@angular/common';
import { Component, OnInit, effect, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Observable, combineLatest, debounceTime, distinctUntilChanged, finalize, map, startWith } from 'rxjs';
import { Employee, EmployeeInput } from '../../models/employee.model';
import { EmployeeService } from '../../services/employee.service';
import { EmployeeDetailsComponent } from '../employee-details/employee-details.component';
import { EmployeeFormComponent } from '../employee-form/employee-form.component';
import { ModalDirective } from '../../modal.directive';
import { EmployeeListComponent } from '../employee-list/employee-list.component';

@Component({
  selector: 'app-dashboard',
  imports: [ModalDirective, AsyncPipe, ReactiveFormsModule, EmployeeListComponent, EmployeeDetailsComponent, EmployeeFormComponent],
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent implements OnInit {
  private service = inject(EmployeeService);
  view = signal<'home' | 'emp'>('home'); table = signal(false);
  departments = ['Engineering', 'Marketing', 'Accounting', 'Support'];
  sort = new FormControl('', { nonNullable: true });
  employees$ = this.service.employees$;
  search = new FormControl('', { nonNullable: true });
  gender = new FormControl('', { nonNullable: true });
  department = new FormControl('', { nonNullable: true });

  loading = signal(true); error = signal(''); busy = signal(false);
  toast = signal('');
  selected = signal<Employee | null>(null);
  editing = signal<Employee | null>(null);
  adding = signal(false);
  deleting = signal<Employee | null>(null);

  filtered$ = combineLatest([
    this.service.employees$,
    this.search.valueChanges.pipe(startWith(''), debounceTime(300), map((v) => v.trim().toLowerCase()), distinctUntilChanged()),
    this.gender.valueChanges.pipe(startWith('')),
    this.department.valueChanges.pipe(startWith('')),
    this.sort.valueChanges.pipe(startWith('')),
  ]).pipe(map(([list, q, g, d, s]) => list.filter((e) =>
    `${e.firstName} ${e.lastName} ${e.email}`.toLowerCase().includes(q) &&
    (!g || e.gender === g) && (!d || e.company?.department === d))
    .sort((a, b) => s === 'firstName' ? a.firstName.localeCompare(b.firstName)
      : s === 'department' ? (a.company?.department ?? '').localeCompare(b.company?.department ?? '') : 0)));

  constructor() { effect(() => { document.body.dataset['view'] = this.view(); }); }

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true); this.error.set('');
    this.service.load().pipe(finalize(() => this.loading.set(false)))
      .subscribe({ error: (e: Error) => this.error.set(e.message) });
  }
  save(input: EmployeeInput) {
    const old = this.editing();
    const call$: Observable<unknown> = old ? this.service.update(old, input) : this.service.add(input);
    this.run(call$, old ? 'Employee approved and updated' : 'Employee approved and added', () => { this.closeForm(); this.view.set('emp'); });
  }
  confirmDelete(e: Employee) {
    this.run(this.service.remove(e), 'Employee deleted', () => this.deleting.set(null));
  }
  closeForm() { this.adding.set(false); this.editing.set(null); }

  private run(call$: Observable<unknown>, success: string, done: () => void) {
    this.busy.set(true);
    call$.pipe(finalize(() => this.busy.set(false))).subscribe({
      next: () => { done(); this.notify(success); },
      error: (e: Error) => this.notify(e.message),
    });
  }
  private notify(text: string) {
    this.toast.set(text);
    setTimeout(() => this.toast.set(''), 2500);
  }
}
