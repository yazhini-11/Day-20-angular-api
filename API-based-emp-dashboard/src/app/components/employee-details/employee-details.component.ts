import { Component, computed, input, output } from '@angular/core';
import { Employee } from '../../models/employee.model';
import { ModalDirective } from '../../modal.directive';
@Component({
  selector: 'app-employee-details',
  imports: [ModalDirective],
  template: `
    <dialog appModal (cancel)="closed.emit()">
      <h2><span class="av">{{ employee().firstName[0] }}{{ employee().lastName[0] }}</span>{{ employee().firstName }} {{ employee().lastName }}</h2>
      @for (r of rows(); track r[0]) { <p>{{ r[0] }}: {{ r[1] ?? '-' }}</p> }
      <button data-a="close" (click)="closed.emit()">Close</button>
    </dialog>`,
})
export class EmployeeDetailsComponent {
  employee = input.required<Employee>();
  closed = output<void>();
  rows = computed(() => {
    const e = this.employee();
    return Object.entries({ id: e.id, email: e.email, phone: e.phone, gender: e.gender, department: e.company?.department,
      title: e.company?.title, age: e.age, city: e.address?.city, experience: e.experience, joined: e.joined,
      degree: e.degree, college: e.university, passed: e.passed, skills: e.skills, approver: e.approver });
  });
}
