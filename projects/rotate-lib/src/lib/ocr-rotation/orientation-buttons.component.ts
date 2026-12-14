import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
} from '@angular/core';
import { CdkMenuModule } from '@angular/cdk/menu';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RotationIconsService } from './rotation-icons.service';
import {
  OCR_ROTATION_LOCALE,
  OCR_ROTATION_TRANSLATIONS,
} from './translations';

@Component({
  selector: 'ocr-rotation-orientation-buttons',
  standalone: true,
  imports: [CdkMenuModule, MatButtonModule, MatIconModule, MatTooltipModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './orientation-buttons.component.html',
  styleUrl: './orientation-buttons.component.css',
})
export class OrientationButtonsComponent {
  readonly disabled = input(false);
  readonly popup = input(false);
  readonly rotate = output<number>();

  private readonly locale = inject(OCR_ROTATION_LOCALE);
  private readonly icons = inject(RotationIconsService);
  private readonly translations = inject(OCR_ROTATION_TRANSLATIONS);
  readonly text = computed(() => this.translations[this.locale]);
  readonly options = computed(() => [
    { delta: -90, icon: 'ocr-rotation:rotateLeft', label: this.text().rotateLeft90 },
    { delta: 90, icon: 'ocr-rotation:rotateRight', label: this.text().rotateRight90 },
    { delta: 180, icon: 'ocr-rotation:rotateHalf', label: this.text().rotate180 },
  ]);

}
