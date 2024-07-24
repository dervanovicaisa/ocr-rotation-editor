import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'lib-loader',
  template: `
    <div
      *ngIf="loading"
      class="d-flex justify-content-center align-items-center"
      style="height: 100vh;"
    >
      <div
        class="spinner-border"
        role="status"
        [style.width]="loadingSize"
        [style.height]="loadingSize"
      >
        <span class="sr-only">{{ loadingText }}</span>
      </div>
      <p class="ml-2" [ngClass]="loadingTextClass">{{ loadingText }}</p>
    </div>
  `,
  styles: [],
  standalone: true,
  imports: [CommonModule],
})
export class LoaderComponent implements OnInit {
  @Input() loading = false;
  @Input() loadingText = 'Loading...';
  @Input() loadingTextClass = 'text-primary';
  @Input() loadingClass = 'spinner-border';
  @Input() loadingSize = '5rem';

  constructor() {}

  ngOnInit(): void {}
}
