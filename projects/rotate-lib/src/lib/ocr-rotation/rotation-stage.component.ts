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
  signal,
  viewChild,
} from '@angular/core';
import {
  OCR_ROTATION_LOCALE,
  OCR_ROTATION_TRANSLATIONS,
} from './translations';

interface Dimensions {
  width: number;
  height: number;
}

@Component({
  selector: 'ocr-rotation-stage',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './rotation-stage.component.html',
  styleUrl: './rotation-stage.component.css',
})
export class RotationStageComponent {
  readonly src = input<string | null>(null);
  readonly alt = input('');
  readonly rotation = input(0);
  readonly guides = input(true);

  private readonly stage = viewChild.required<ElementRef<HTMLDivElement>>('stage');
  private readonly destroyRef = inject(DestroyRef);
  private readonly locale = inject(OCR_ROTATION_LOCALE);
  private readonly translations = inject(OCR_ROTATION_TRANSLATIONS);
  readonly text = computed(() => this.translations[this.locale]);

  readonly loaded = signal(false);
  readonly imageError = signal(false);
  readonly imageDimensions = signal<Dimensions>({ width: 0, height: 0 });
  private readonly stageDimensions = signal<Dimensions>({ width: 0, height: 0 });
  private resizeObserver?: ResizeObserver;

  readonly fitScale = computed(() => {
    const image = this.imageDimensions();
    const stage = this.stageDimensions();
    if (image.width <= 0 || image.height <= 0 || stage.width <= 0 || stage.height <= 0) {
      return 0;
    }

    const radians = (this.rotation() * Math.PI) / 180;
    const cosine = Math.abs(Math.cos(radians));
    const sine = Math.abs(Math.sin(radians));
    const rotatedWidth = image.width * cosine + image.height * sine;
    const rotatedHeight = image.width * sine + image.height * cosine;
    return Math.min(
      1,
      (stage.width * 0.92) / rotatedWidth,
      (stage.height * 0.92) / rotatedHeight
    );
  });

  constructor() {
    effect(() => {
      this.src();
      this.loaded.set(false);
      this.imageError.set(false);
      this.imageDimensions.set({ width: 0, height: 0 });
    });

    afterNextRender(() => {
      const element = this.stage().nativeElement;
      const bounds = element.getBoundingClientRect();
      this.stageDimensions.set({
        width: bounds.width,
        height: bounds.height,
      });
      if (typeof ResizeObserver !== 'undefined') {
        this.resizeObserver = new ResizeObserver((entries) => {
          const entry = entries[0];
          if (entry) {
            this.stageDimensions.set({
              width: entry.contentRect.width,
              height: entry.contentRect.height,
            });
          }
        });
        this.resizeObserver.observe(element);
      }
    });

    this.destroyRef.onDestroy(() => this.resizeObserver?.disconnect());
  }

  onImageLoad(event: Event): void {
    const image = event.currentTarget;
    if (!(image instanceof HTMLImageElement)) {
      throw new Error('Image load event did not originate from an image element.');
    }
    this.imageDimensions.set({
      width: image.naturalWidth,
      height: image.naturalHeight,
    });
    this.imageError.set(false);
    this.loaded.set(true);
  }

  onImageError(): void {
    this.imageError.set(true);
    this.loaded.set(false);
  }
}
