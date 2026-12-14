import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
} from '@angular/core';
import {
  OCR_ROTATION_LOCALE,
  OCR_ROTATION_TRANSLATIONS,
} from './translations';

@Component({
  selector: 'ocr-rotation-orientation-buttons',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './orientation-buttons.component.html',
  styleUrl: './orientation-buttons.component.css',
})
export class OrientationButtonsComponent {
  readonly disabled = input(false);
  readonly rotate = output<number>();

  private readonly locale = inject(OCR_ROTATION_LOCALE);
  private readonly translations = inject(OCR_ROTATION_TRANSLATIONS);
  readonly text = computed(() => this.translations[this.locale]);
}
