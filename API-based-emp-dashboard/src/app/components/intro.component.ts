import { Component, input, output } from '@angular/core';
import { Employee } from '../models/employee.model';
@Component({
  selector: 'app-intro',
  template: `
    <div class="hero"><div>
      <h1>Every employee<br>is our asset</h1>
      <p>Keep everyone’s details in one place. Register new joiners, find a colleague in seconds and keep records up to date.</p>
      <button class="pri" (click)="add.emit()">Add employee</button> <button class="pri" (click)="open.emit()">View employees</button>
      <p><b>{{ team().length }} team members and growing</b></p>
    </div><div class="orbit" aria-hidden="true"><b>🏢</b><span>👩</span><span>👨</span></div></div>
    <div class="cards">
      <button (click)="add.emit()"><i>➕</i><b>Add employee</b>A guided four-step form with a final approval.</button>
      <button (click)="open.emit()"><i>👥</i><b>View employees</b>Search, filter, view, edit or delete.</button>
    </div>
    <h2>How adding an employee works</h2>
    <div class="cards">@for (s of steps; track s; let i = $index) { <div><i>{{ i + 1 }}</i><b>{{ s }}</b></div> }</div>
    <h2>Meet the team</h2>
    <div class="belt"><div>@for (e of team().slice(0, 12); track e.id) {
      <div class="mini"><img [src]="e.image" alt="" width="52"><br><b>{{ e.firstName }} {{ e.lastName }}</b><br>{{ e.company?.department }}</div>
    }</div></div>`,
  styles: `
    :host{display:block;text-align:center}h1{font-size:clamp(34px,5vw,62px);line-height:1.1;color:#075985;margin:0}
    .hero{display:flex;flex-wrap:wrap;gap:30px;align-items:center;justify-content:center;padding:36px;border-radius:48px;background:linear-gradient(120deg,#e0f6ff,#7dd3fc);text-align:left}
    .hero>div:first-child{flex:1;min-width:260px}
    .orbit{position:relative;width:240px;height:240px;border:2px dashed #0369a1;border-radius:50%;animation:spin 22s linear infinite}
    .orbit b{position:absolute;inset:60px;border-radius:50%;background:#fff;display:grid;place-items:center;font-size:60px}
    .orbit span{position:absolute;left:92px;top:-28px;font-size:40px}.orbit span:last-child{top:auto;bottom:-28px}
    .cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:18px;margin:28px 0}
    .cards>*{background:#fff;border:2px solid #7dd3fc;border-radius:32px;padding:26px;animation:rise .8s backwards;transition:transform .2s}.cards>:hover{transform:translateY(-8px)}
    i{display:block;font-size:40px;font-style:normal}b{display:block}
    .belt{overflow:hidden}.belt>div{display:flex;width:max-content;animation:belt 30s linear infinite alternate}
    .mini{width:180px;margin-right:16px;background:#fff;border-radius:24px;padding:14px}
    @keyframes spin{to{transform:rotate(360deg)}}@keyframes rise{from{opacity:0;transform:translateY(40px)}}@keyframes belt{to{transform:translateX(min(0px,calc(100vw - 100% - 260px)))}}
    @media(prefers-reduced-motion:reduce){*{animation:none!important}.belt{overflow:auto}}`,
})
export class IntroComponent {
  team = input.required<Employee[]>();
  add = output<void>(); open = output<void>();
  steps = ['Personal details', 'Professional details', 'Qualification', 'Approval'];
}
