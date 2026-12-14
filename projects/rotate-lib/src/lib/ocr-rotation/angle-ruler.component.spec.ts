import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AngleRulerComponent } from './angle-ruler.component';

describe('AngleRuler', () => {
  let fixture: ComponentFixture<AngleRulerComponent>;
  let component: AngleRulerComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AngleRulerComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(AngleRulerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  afterEach(() => fixture.destroy());

  it('exposes slider values and responds to keyboard input', () => {
    const ruler = fixture.nativeElement.querySelector(
      'canvas'
    ) as HTMLCanvasElement;
    expect(ruler.getAttribute('role')).toBe('slider');
    expect(ruler.getAttribute('aria-valuemin')).toBe('-15');
    expect(ruler.getAttribute('aria-valuemax')).toBe('15');

    ruler.focus();
    ruler.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })
    );
    fixture.detectChanges();
    expect(component.value()).toBe(0.1);
    expect(ruler.getAttribute('aria-valuenow')).toBe('0.1');
  });

  it('supports wheel adjustment within the configured range', () => {
    const ruler = fixture.nativeElement.querySelector(
      'canvas'
    ) as HTMLCanvasElement;
    ruler.dispatchEvent(
      new WheelEvent('wheel', { deltaY: -1, bubbles: true, cancelable: true })
    );

    expect(component.value()).toBe(0.1);
  });

  it('schedules a redraw when an ancestor theme changes', async () => {
    await new Promise<void>((resolve) => setTimeout(resolve, 50));
    const animationFrame = spyOn(window, 'requestAnimationFrame').and.callThrough();
    fixture.nativeElement.setAttribute('data-theme', 'dark');
    await new Promise<void>((resolve) => setTimeout(resolve, 50));
    expect(animationFrame).toHaveBeenCalled();
  });
});
