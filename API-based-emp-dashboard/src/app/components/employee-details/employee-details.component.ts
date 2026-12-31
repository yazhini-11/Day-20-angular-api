import { Component, input, output } from '@angular/core';
import { Employee } from '../../models/employee.model';
@Component({
  selector: 'app-employee-details',
  template: `
    @let e = employee();
    <div class="overlay"><div class="modal">
      <img [src]="e.image" [alt]="e.firstName" width="96">
      <h2>{{ e.firstName }} {{ e.lastName }}</h2>
      <p>Employee ID: {{ e.id }}</p><p>Email: {{ e.email }}</p><p>Phone: {{ e.phone }}</p>
      <p>Gender: {{ e.gender }}</p><p>Age: {{ e.age ?? '-' }}</p><p>Birth date: {{ e.birthDate ?? '-' }}</p>
      <p>Department: {{ e.company?.department }}</p>
      <p>Job: {{ e.company?.title ?? '-' }}, {{ e.company?.name ?? '-' }}</p>
      <p>University: {{ e.university ?? '-' }}</p>
      <p>Qualification: {{ e.degree ?? '-' }} {{ e.passed }}</p><p>Skills: {{ e.skills ?? '-' }}</p>
      <p>Experience: {{ e.experience ?? '-' }}</p><p>Joined: {{ e.joined ?? '-' }}</p><p>Approved by: {{ e.approver ?? '-' }}</p>
      @if (e.address; as a) { <p>Address: {{ a.address }}, {{ a.city }}, {{ a.state }}, {{ a.country }}</p> }
      <button class="pri" (click)="closed.emit()">Close</button>
    </div></div>`,
})
export class EmployeeDetailsComponent {
  employee = input.required<Employee>();
  closed = output<void>();
}
