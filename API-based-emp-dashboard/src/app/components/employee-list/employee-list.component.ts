import { Component, input, output } from '@angular/core';
import { Employee } from '../../models/employee.model';
@Component({
  selector: 'app-employee-list',
  template: `
    @if (!employees().length) {
      <div class="msg">No employees found. Clear the filters or add one.</div>
    } @else if (table()) {
      <div class="tbl"><table><tr><th>Name</th><th>Email</th><th>Department</th><th>Actions</th></tr>
        @for (u of employees(); track u.id) {
          <tr><td>{{ u.firstName }} {{ u.lastName }}</td><td>{{ u.email }}</td><td>{{ u.company?.department }}</td>
          <td><button data-a="view" (click)="view.emit(u)">View</button> <button data-a="edit" (click)="edit.emit(u)">Edit</button> <button data-a="del" (click)="remove.emit(u)">Delete</button></td></tr>
        }
      </table></div>
    } @else {
      <p>{{ employees().length }} employees found</p>
      <div class="grid">
        @for (u of employees(); track u.id) {
          <article class="card" [style.--h]="hue[u.company?.department ?? '']"><div class="top"></div><span class="id">ID {{ u.id }}</span>
            <span class="av">{{ u.firstName[0] }}{{ u.lastName[0] }}</span><h3>{{ u.firstName }} {{ u.lastName }}</h3><span class="tag">{{ u.company?.department }}</span>
            <p>{{ u.email }}</p><p>{{ u.phone }}</p><p>Gender: {{ u.gender }}</p>
            <div class="acts"><button data-a="view" (click)="view.emit(u)">View</button><button data-a="edit" (click)="edit.emit(u)">Edit</button><button class="del" data-a="del" (click)="remove.emit(u)">Delete</button></div>
          </article>
        }
      </div>
    }`,
})
export class EmployeeListComponent {
  employees = input.required<Employee[]>();
  table = input(false);
  view = output<Employee>(); edit = output<Employee>(); remove = output<Employee>();
  hue: Record<string, number> = { Engineering: 255, Marketing: 330, Accounting: 170, Support: 25 };
}
