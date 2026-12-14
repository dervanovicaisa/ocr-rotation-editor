import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';
import { CdkMenuModule } from '@angular/cdk/menu';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { AngleRulerComponent } from './angle-ruler.component';
import {
  composeRotation,
  rotateFine,
  rotateOrientation,
  splitRotation,
} from './angle-utils';
import { OcrRotationPage, AutoDetectRotation, SavedPageRotation } from './models';
import { OrientationButtonsComponent } from './orientation-buttons.component';
import { PageRailComponent } from './page-rail.component';
import { RotationEditorState } from './rotation-editor-state.service';
import { OCR_ROTATION_CONFIG } from './rotation-config';
import { RotationStageComponent } from './rotation-stage.component';
import { RotationIconsService } from './rotation-icons.service';
import {
  OCR_ROTATION_LOCALE,
  OCR_ROTATION_TRANSLATIONS,
} from './translations';

@Component({
  selector: 'ocr-rotation-editor',
  standalone: true,
  imports: [
    AngleRulerComponent,
    OrientationButtonsComponent,
    PageRailComponent,
    RotationStageComponent,
    CdkMenuModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
  ],
  providers: [RotationEditorState],
  host: {
    '[class.ocr-rot-fallback-theme]': 'fallbackTheme()',
    '[attr.data-ocr-theme]': 'theme()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './ocr-rotation-editor.component.html',
  styleUrls: ['./ocr-rotation-editor.component.css', './ocr-rotation-theme.scss'],
})
export class OcrRotationEditorComponent {
  private static nextInstance = 0;

  readonly pages = input.required<readonly OcrRotationPage[]>();
  readonly autoDetect = input<AutoDetectRotation | undefined>();
  readonly theme = input<'light' | 'dark' | 'auto'>('light');
  readonly saved = output<readonly SavedPageRotation[]>();
  readonly closed = output<void>();

  readonly instanceId = `ocr-rotation-editor-${OcrRotationEditorComponent.nextInstance++}`;
  readonly state = inject(RotationEditorState);
  readonly config = inject(OCR_ROTATION_CONFIG);
  readonly fallbackTheme = signal(false);

  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);
  private readonly locale = inject(OCR_ROTATION_LOCALE);
  private readonly icons = inject(RotationIconsService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly translations = inject(OCR_ROTATION_TRANSLATIONS);
  readonly text = computed(() => this.translations[this.locale]);
  readonly showGuides = signal(this.config.showGuides);
  readonly detecting = signal(false);
  readonly detectionError = signal<string | null>(null);
  readonly activePage = this.state.activePage;
  readonly activePageModified = computed(() => {
    const page = this.activePage();
    return !!page && this.state.modifiedIds().has(page.id);
  });
  readonly menuTheme = signal({
    surface: '',
    control: '',
    text: '',
    border: '',
    focus: '',
    shadow: '',
    colorScheme: '',
    spacing: '',
    radius: '',
    borderWidth: '',
    focusWidth: '',
    focusOffset: '',
    shadowY: '',
    shadowBlur: '',
  });
  readonly fineAngle = computed(() => {
    const page = this.activePage();
    return page
      ? splitRotation(page.rotation, this.config.fineRange).fine
      : 0;
  });
  readonly canApply = computed(() => this.state.modifiedCount() > 0);
  readonly status = computed(() => {
    const count = this.state.modifiedCount();
    if (count === 0) {
      return this.text().noChanges;
    }
    return count === 1
      ? this.text().onePageChanged
      : `${count} ${this.text().manyPagesChanged}`;
  });

  constructor() {
    effect(() => {
      const pages = this.pages();
      untracked(() => this.state.setPages(pages));
    });
    afterNextRender(() => {
      const parent = this.host.nativeElement.parentElement;
      const update = () => {
        this.fallbackTheme.set(
          !parent || !getComputedStyle(parent).getPropertyValue('--mat-sys-primary').trim()
        );
      };
      update();
      if (parent && typeof MutationObserver !== 'undefined') {
        const observer = new MutationObserver(update);
        for (let ancestor: HTMLElement | null = parent; ancestor; ancestor = ancestor.parentElement) {
          observer.observe(ancestor, {
            attributes: true,
            attributeFilter: ['class', 'style', 'data-theme'],
          });
        }
        this.destroyRef.onDestroy(() => observer.disconnect());
      }
    });
  }

  onOrientationChange(delta: number): void {
    const page = this.activePage();
    if (page) {
      this.state.setRotation(
        page.id,
        rotateOrientation(page.rotation, delta, this.config.fineRange)
      );
    }
  }

  syncMenuTheme(editor: HTMLElement): void {
    const styles = getComputedStyle(editor);
    const color = (name: string) =>
      styles.getPropertyValue(`--ocr-rot-color-${name}`).trim() ||
      styles.getPropertyValue(`--ocr-rot-default-color-${name}`).trim();
    this.menuTheme.set({
      surface: color('surface'),
      control: color('control'),
      text: color('text'),
      border: color('border'),
      focus: color('focus'),
      shadow: color('shadow'),
      colorScheme: styles.colorScheme,
      spacing: styles.getPropertyValue('--ocr-rot-space-1').trim(),
      radius: styles.getPropertyValue('--ocr-rot-radius-md').trim(),
      borderWidth: styles.getPropertyValue('--ocr-rot-border-width').trim(),
      focusWidth: styles.getPropertyValue('--ocr-rot-focus-width').trim(),
      focusOffset: styles.getPropertyValue('--ocr-rot-focus-offset').trim(),
      shadowY: styles.getPropertyValue('--ocr-rot-shadow-y').trim(),
      shadowBlur: styles.getPropertyValue('--ocr-rot-shadow-blur').trim(),
    });
  }

  onFineAngleChange(fineAngle: number): void {
    const page = this.activePage();
    if (page) {
      const orientation = splitRotation(
        page.rotation,
        this.config.fineRange
      ).orientation;
      this.state.setRotation(
        page.id,
        composeRotation(orientation, fineAngle, this.config.fineRange)
      );
    }
  }

  onExactAngleChange(event: Event): void {
    const element = event.currentTarget;
    if (!(element instanceof HTMLInputElement) || element.value === '') {
      return;
    }
    const angle = element.valueAsNumber;
    if (Number.isFinite(angle)) {
      this.onFineAngleChange(angle);
    }
  }

  resetCurrentPage(): void {
    const page = this.activePage();
    if (page) {
      this.state.resetPage(page.id);
    }
  }

  selectAdjacentPage(direction: -1 | 1): void {
    const pages = this.state.pages();
    const nextIndex = this.state.activeIndex() + direction;
    const page = pages[nextIndex];
    if (page) {
      this.state.selectPage(page.id);
    }
  }

  onEditorKeydown(event: KeyboardEvent): void {
    const target = event.target;
    const isTextControl =
      target instanceof HTMLInputElement ||
      target instanceof HTMLTextAreaElement ||
      (target instanceof HTMLElement && target.isContentEditable);
    if (isTextControl) {
      return;
    }

    if (event.key === '[' || event.key === ']') {
      this.selectAdjacentPage(event.key === '[' ? -1 : 1);
      event.preventDefault();
      return;
    }

    if (
      target instanceof HTMLButtonElement ||
      (target instanceof HTMLElement && target.getAttribute('role') === 'slider')
    ) {
      return;
    }

    const page = this.activePage();
    if (!page) {
      return;
    }

    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      const delta = event.shiftKey ? 1 : this.config.step;
      this.state.setRotation(
        page.id,
        rotateFine(
          page.rotation,
          event.key === 'ArrowLeft' ? -delta : delta,
          this.config.fineRange
        )
      );
      event.preventDefault();
    }
  }

  async runAutoCorrection(): Promise<void> {
    const detector = this.autoDetect();
    const page = this.activePage();
    if (!detector || !page || this.detecting()) {
      return;
    }

    this.detectionError.set(null);
    this.detecting.set(true);
    try {
      const correction = await detector({
        id: page.id,
        src: page.src,
        rotation: page.rotation,
      });
      if (!Number.isFinite(correction)) {
        throw new RangeError('The auto-detection function returned an invalid angle.');
      }
      const latestPage = this.state.pages().find((item) => item.id === page.id);
      if (latestPage) {
        this.state.setRotation(
          page.id,
          rotateFine(
            latestPage.rotation,
            correction,
            this.config.fineRange
          )
        );
      }
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      this.detectionError.set(`${this.text().correctionError}: ${detail}`);
    } finally {
      this.detecting.set(false);
    }
  }

  applyChanges(): void {
    if (!this.canApply()) {
      return;
    }
    this.saved.emit(
      this.state.modifiedPages().map(({ id, rotation }) => ({ id, rotation }))
    );
    this.snackBar.open(this.text().changesSubmitted, undefined, { duration: 3000 });
  }
}
