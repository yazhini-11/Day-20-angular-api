import { Component, input, output } from '@angular/core';
import { Employee } from '../../models/employee.model';
@Component({
  selector: 'app-employee-list',
  template: `
    @if (table()) {
      <div class="tbl"><table><tr><th>Photo</th><th>Name</th><th>Email</th><th>Phone</th><th>Gender</th><th>Actions</th></tr>
        @for (e of employees(); track e.id) {
          <tr><td><img class="small" [src]="e.image" [alt]="e.firstName"></td><td>{{ e.firstName }} {{ e.lastName }}</td><td>{{ e.email }}</td><td>{{ e.phone }}</td><td>{{ e.gender }}</td>
          <td><button class="view" (click)="view.emit(e)">View</button> <button class="edit" (click)="edit.emit(e)">Edit</button> <button class="del" (click)="remove.emit(e)">Delete</button></td></tr>
        }
      </table></div>
    } @else {
    <div class="grid">
      @for (e of employees(); track e.id) {
        <article>
          <div class="top"><span>ID {{ e.id }}</span></div>
          <img [src]="e.image" [alt]="e.firstName" loading="lazy">
          <h3>{{ e.firstName }} {{ e.lastName }}</h3><b>{{ e.company?.department }}</b>
          <p>{{ e.email }}</p><p>{{ e.phone }}</p><p>Gender: {{ e.gender }}</p>
          <button class="view" (click)="view.emit(e)">View</button>
          <button class="edit" (click)="edit.emit(e)">Edit</button>
          <button class="del" (click)="remove.emit(e)">Delete</button>
        </article>
      }
    </div>
    }`,
  styles: `
    .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:24px}
    article{border:2px solid #7dd3fc;background:#fff;border-radius:28px;overflow:hidden;text-align:center;padding-bottom:20px;box-shadow:0 10px 24px #2b1d6e22;overflow-wrap:anywhere}
    .top{height:96px;text-align:right;padding:12px;background:linear-gradient(120deg,#38bdf8,#bae6fd)}
    .top span{background:#fff;border-radius:99px;padding:2px 10px;font-weight:700}
    img{width:96px;height:96px;margin-top:-48px;border-radius:50%;border:4px solid #fff;background:#eee}
    h3{margin:8px 0}p{margin:2px 8px;color:#5d677c}article button{margin:10px 3px 0;padding:8px 16px}
    .tbl{overflow-x:auto;background:#fff;border-radius:22px;padding:8px}table{width:100%;white-space:nowrap;text-align:left}td,th{padding:8px}.tbl .small{width:40px;height:40px;margin:0}`,
})
export class EmployeeListComponent {
  employees = input.required<Employee[]>();
  table = input(false);
  view = output<Employee>(); edit = output<Employee>(); remove = output<Employee>();
}
