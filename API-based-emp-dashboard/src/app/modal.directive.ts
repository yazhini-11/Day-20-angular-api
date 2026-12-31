import { AfterViewInit, Directive, ElementRef, inject } from '@angular/core';
@Directive({ selector: 'dialog[appModal]' })
export class ModalDirective implements AfterViewInit {
  private el = inject<ElementRef<HTMLDialogElement>>(ElementRef);
  ngAfterViewInit() { this.el.nativeElement.showModal(); }
}
