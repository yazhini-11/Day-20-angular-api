import { Component, OnInit, inject, input, output, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Employee, EmployeeInput } from '../../models/employee.model';

@Component({
  selector: 'app-employee-form',
  imports: [ReactiveFormsModule],
  template: `
    <div class="overlay"><form class="modal" [formGroup]="form" (ngSubmit)="next()">
      <h2>{{ employee() ? 'Edit' : 'Add' }} employee</h2>
      <ol class="steps">@for (n of names; track n; let i = $index) { <li [class.done]="i <= step()">{{ i + 1 }}. {{ n }}</li> }</ol>
      <fieldset formGroupName="s0" [hidden]="step() !== 0">
        <label>First name <input type="text" formControlName="firstName"></label>
        <label>Last name <input type="text" formControlName="lastName"></label>
        <label>Email <input type="email" formControlName="email"></label>
        <label>Phone <input type="tel" formControlName="phone"></label>
        <label>Gender <select formControlName="gender"><option value="">Choose</option><option>female</option><option>male</option></select></label>
        <label>Age <input type="number" formControlName="age"></label>
        <label>City <input type="text" formControlName="city"></label>
      </fieldset>
      <fieldset formGroupName="s1" [hidden]="step() !== 1">
        <label>Department <select formControlName="department"><option value="">Choose</option>@for (d of departments(); track d) { <option>{{ d }}</option> }</select></label>
        <label>Job title <input type="text" formControlName="title"></label>
        <label>Experience in years <input type="number" formControlName="experience"></label>
        <label>Joining date <input type="date" formControlName="joined"></label>
      </fieldset>
      <fieldset formGroupName="s2" [hidden]="step() !== 2">
        <label>Highest qualification <select formControlName="degree"><option value="">Choose</option><option>Diploma</option><option>Bachelor’s degree</option><option>Master’s degree</option><option>Doctorate</option></select></label>
        <label>College or university <input type="text" formControlName="college"></label>
        <label>Year of passing <input type="number" formControlName="passed"></label>
        <label>Skills <input type="text" formControlName="skills"></label>
      </fieldset>
      <fieldset formGroupName="s3" [hidden]="step() !== 3">
        <dl>@for (r of review(); track r[0]) { <dt>{{ r[0] }}</dt><dd>{{ r[1] }}</dd> }</dl>
        <label>Approved by <input type="text" formControlName="approver"></label>
        <label class="ok"><input type="checkbox" formControlName="agree"> I have checked these details and approve them</label>
      </fieldset>
      @if (invalid()) { <p class="warn">Fill in every field on this step.</p> }
      @if (step()) { <button type="button" (click)="step.set(step() - 1)">Back</button> }
      <button class="pri" [disabled]="saving()">{{ step() < 3 ? 'Next' : saving() ? 'Saving…' : 'Approve and save' }}</button>
      <button type="button" (click)="closed.emit()">Cancel</button>
    </form></div>`,
  styles: `
    fieldset{border:0;padding:0;margin:0 0 12px}.warn{color:#c62828}
    .steps{display:flex;gap:4px;list-style:none;padding:0;font-size:11px}.steps li{flex:1;border-top:5px solid #cfe6f7}.steps .done{border-color:#0369a1;color:#0369a1}
    dl{display:grid;grid-template-columns:auto 1fr;gap:4px 12px}dd{margin:0;font-weight:600}.modal .ok input{display:inline;width:auto}`,
})
export class EmployeeFormComponent implements OnInit {
  employee = input<Employee | null>(null);
  departments = input.required<string[]>();
  saving = input(false);
  saved = output<EmployeeInput>(); closed = output<void>();
  names = ['Personal', 'Professional', 'Qualification', 'Approval'];
  step = signal(0); invalid = signal(false); review = signal<string[][]>([]);
  private fb = inject(FormBuilder).nonNullable;
  form = this.fb.group({
    s0: this.fb.group({ firstName: ['', Validators.required], lastName: ['', Validators.required], email: ['', [Validators.required, Validators.email]], phone: ['', Validators.required], gender: ['', Validators.required], age: ['', Validators.required], city: ['', Validators.required] }),
    s1: this.fb.group({ department: ['', Validators.required], title: ['', Validators.required], experience: ['', Validators.required], joined: ['', Validators.required] }),
    s2: this.fb.group({ degree: ['', Validators.required], college: ['', Validators.required], passed: ['', Validators.required], skills: ['', Validators.required] }),
    s3: this.fb.group({ approver: ['', Validators.required], agree: [false, Validators.requiredTrue] }),
  });
  ngOnInit() {
    const e = this.employee();
    if (!e) return;
    const v = { ...e, ...e.company, city: e.address?.city, college: e.university } as Record<string, any>;
    (Object.values(this.form.controls) as FormGroup[]).forEach((g) => g.patchValue(v));
  }
  next() {
    const group = Object.values(this.form.controls)[this.step()];
    this.invalid.set(group.invalid);
    if (group.invalid) return;
    const { s0, s1, s2, s3 } = this.form.getRawValue();
    if (this.step() < 3) {
      const labels: Record<string, string> = { firstName: 'First name', lastName: 'Last name', email: 'Email', phone: 'Phone', gender: 'Gender', age: 'Age', city: 'City', department: 'Department', title: 'Job title', experience: 'Experience in years', joined: 'Joining date', degree: 'Highest qualification', college: 'College or university', passed: 'Year of passing', skills: 'Skills' };
      this.review.set(Object.entries({ ...s0, ...s1, ...s2 }).map(([k, v]) => [labels[k], String(v)]));
      this.step.set(this.step() + 1);
    } else {
      this.saved.emit({ ...s0, ...s1, ...s2, approver: s3.approver } as EmployeeInput);
    }
  }
}
