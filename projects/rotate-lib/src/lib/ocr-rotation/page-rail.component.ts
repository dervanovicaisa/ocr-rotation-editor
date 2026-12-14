import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import {
  OCR_ROTATION_LOCALE,
  OCR_ROTATION_TRANSLATIONS,
} from './translations';
import { RotationPageView } from './models';

@Component({
  selector: 'ocr-rotation-page-rail',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './page-rail.component.html',
  styleUrl: './page-rail.component.css',
})
export class PageRailComponent {
  readonly pages = input.required<readonly RotationPageView[]>();
  readonly activeId = input<string | null>(null);
  readonly modifiedIds = input<ReadonlySet<string>>(new Set<string>());
  readonly pageSelected = output<string>();

  private readonly locale = inject(OCR_ROTATION_LOCALE);
  private readonly translations = inject(OCR_ROTATION_TRANSLATIONS);
  readonly text = computed(() => this.translations[this.locale]);
}
