import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  effect,
  inject,
  input,
  model,
  viewChild,
} from '@angular/core';
import {
  OCR_ROTATION_LOCALE,
  OCR_ROTATION_TRANSLATIONS,
} from './translations';

@Component({
  selector: 'ocr-rotation-angle-ruler',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './angle-ruler.component.html',
  styleUrl: './angle-ruler.component.css',
})
export class AngleRulerComponent {
  readonly value = model(0);
  readonly min = input(-15);
  readonly max = input(15);
  readonly step = input(0.1);
  readonly disabled = input(false);

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('ruler');
  private readonly locale = inject(OCR_ROTATION_LOCALE);
  private readonly translations = inject(OCR_ROTATION_TRANSLATIONS);
  private readonly destroyRef = inject(DestroyRef);
  readonly label = this.translations[this.locale].fineTilt;

  private resizeObserver?: ResizeObserver;
  private themeObserver?: MutationObserver;
  private colorScheme?: MediaQueryList;
  private readonly onThemeChange = () => this.scheduleDraw();
  private animationFrame: number | null = null;
  private ready = false;
  private dragging = false;

  constructor() {
    effect(() => {
      this.value();
      this.min();
      this.max();
      this.step();
      this.disabled();
      if (this.ready) {
        this.scheduleDraw();
      }
    });

    afterNextRender(() => {
      this.ready = true;
      const canvas = this.canvas().nativeElement;
      if (typeof ResizeObserver !== 'undefined') {
        this.resizeObserver = new ResizeObserver(() => this.scheduleDraw());
        this.resizeObserver.observe(canvas);
      }
      if (typeof MutationObserver !== 'undefined') {
        this.themeObserver = new MutationObserver(this.onThemeChange);
        for (let node: HTMLElement | null = canvas; node; node = node.parentElement) {
          this.themeObserver.observe(node, {
            attributes: true,
            attributeFilter: ['class', 'style', 'data-theme', 'data-ocr-theme'],
          });
        }
      }
      if (typeof matchMedia !== 'undefined') {
        this.colorScheme = matchMedia('(prefers-color-scheme: dark)');
        this.colorScheme.addEventListener('change', this.onThemeChange);
      }
      this.scheduleDraw();
    });

    this.destroyRef.onDestroy(() => {
      this.resizeObserver?.disconnect();
      this.themeObserver?.disconnect();
      this.colorScheme?.removeEventListener('change', this.onThemeChange);
      if (this.animationFrame !== null && typeof cancelAnimationFrame !== 'undefined') {
        cancelAnimationFrame(this.animationFrame);
      }
    });
  }

  onPointerDown(event: PointerEvent): void {
    if (this.disabled() || event.button !== 0) {
      return;
    }
    this.dragging = true;
    this.canvas().nativeElement.setPointerCapture(event.pointerId);
    this.setFromPointer(event);
    event.preventDefault();
  }

  onPointerMove(event: PointerEvent): void {
    if (!this.disabled() && this.dragging) {
      this.setFromPointer(event);
    }
  }

  onPointerUp(event: PointerEvent): void {
    this.dragging = false;
    const canvas = this.canvas().nativeElement;
    if (canvas.hasPointerCapture(event.pointerId)) {
      canvas.releasePointerCapture(event.pointerId);
    }
  }

  onWheel(event: WheelEvent): void {
    if (this.disabled()) {
      return;
    }
    event.preventDefault();
    this.adjustValue(event.deltaY < 0 ? this.step() : -this.step());
  }

  onKeydown(event: KeyboardEvent): void {
    if (this.disabled()) {
      return;
    }
    const increment = this.step() * (event.shiftKey ? 10 : 1);
    let delta = 0;

    switch (event.key) {
      case 'ArrowLeft':
      case 'ArrowDown':
        delta = -increment;
        break;
      case 'ArrowRight':
      case 'ArrowUp':
        delta = increment;
        break;
      case 'Home':
        this.value.set(this.min());
        break;
      case 'End':
        this.value.set(this.max());
        break;
      default:
        return;
    }

    if (delta !== 0) {
      this.adjustValue(delta);
    }
    event.preventDefault();
    event.stopPropagation();
  }

  private setFromPointer(event: PointerEvent): void {
    const bounds = this.canvas().nativeElement.getBoundingClientRect();
    if (bounds.width <= 0) {
      return;
    }
    const ratio = Math.min(1, Math.max(0, (event.clientX - bounds.left) / bounds.width));
    const value = this.min() + ratio * (this.max() - this.min());
    this.value.set(this.quantize(value));
  }

  private adjustValue(delta: number): void {
    this.value.set(this.quantize(this.value() + delta));
  }

  private quantize(value: number): number {
    const step = this.step();
    const quantized = Math.round(value / step) * step;
    return Number(Math.min(this.max(), Math.max(this.min(), quantized)).toFixed(4));
  }

  private scheduleDraw(): void {
    if (this.animationFrame !== null || typeof requestAnimationFrame === 'undefined') {
      return;
    }
    this.animationFrame = requestAnimationFrame(() => {
      this.animationFrame = null;
      this.draw();
    });
  }

  private draw(): void {
    const canvas = this.canvas().nativeElement;
    const bounds = canvas.getBoundingClientRect();
    if (bounds.width <= 0 || bounds.height <= 0) {
      return;
    }

    const ratio = Math.max(1, globalThis.devicePixelRatio || 1);
    canvas.width = Math.round(bounds.width * ratio);
    canvas.height = Math.round(bounds.height * ratio);
    const context = canvas.getContext('2d');
    if (!context) {
      return;
    }

    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, bounds.width, bounds.height);
    const style = getComputedStyle(canvas);
    const probe = canvas.ownerDocument.createElement('span');
    probe.style.display = 'none';
    canvas.parentElement?.appendChild(probe);
    const resolveColor = (value: string): string => {
      probe.style.color = value;
      return getComputedStyle(probe).color;
    };
    const rulerTick = resolveColor(
      'var(--ocr-rot-color-ruler-tick, var(--ocr-rot-default-color-ruler-tick, var(--mat-sys-on-surface-variant, CanvasText)))'
    );
    const rulerLabel = resolveColor(
      'var(--ocr-rot-color-ruler-label, var(--mat-sys-on-surface, CanvasText))'
    );
    const markerColor = resolveColor(
      'var(--ocr-rot-color-accent, var(--mat-sys-primary, LinkText))'
    );
    probe.remove();
    context.strokeStyle = rulerTick;
    context.fillStyle = rulerLabel;
    context.lineWidth = 1;
    context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    context.textAlign = 'center';

    const minimum = this.min();
    const maximum = this.max();
    for (let angle = Math.ceil(minimum); angle <= maximum; angle += 1) {
      const isMajor = angle % 5 === 0;
      const x = ((angle - minimum) / (maximum - minimum)) * bounds.width;
      const tickLength = isMajor ? bounds.height * 0.45 : bounds.height * 0.25;

      context.beginPath();
      context.moveTo(x, bounds.height);
      context.lineTo(x, bounds.height - tickLength);
      context.stroke();
      if (isMajor && angle > minimum && angle < maximum) {
        const label = `${Math.round(angle)}°`;
        const halfWidth = context.measureText(label).width / 2;
        const labelX = Math.max(halfWidth, Math.min(bounds.width - halfWidth, x));
        context.fillText(label, labelX, bounds.height * 0.35);
      }
    }

    const markerX =
      ((this.value() - minimum) / (maximum - minimum)) * bounds.width;
    context.strokeStyle = markerColor;
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(markerX, 0);
    context.lineTo(markerX, bounds.height);
    context.stroke();
  }
}
