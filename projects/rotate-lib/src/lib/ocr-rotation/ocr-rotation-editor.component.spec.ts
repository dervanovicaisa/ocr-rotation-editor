import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OcrRotationEditorComponent } from './ocr-rotation-editor.component';
import { RotationStageComponent } from './rotation-stage.component';
import { OrientationButtonsComponent } from './orientation-buttons.component';
import { AutoDetectRotation, OcrRotationPage, SavedPageRotation } from './models';

describe('OcrRotationEditor', () => {
  let fixture: ComponentFixture<OcrRotationEditorComponent>;
  let component: OcrRotationEditorComponent;
  const pages: readonly OcrRotationPage[] = [
    { id: 'page-1', src: 'about:blank' },
    { id: 'page-2', src: 'about:blank', rotation: 90 },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OcrRotationEditorComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(OcrRotationEditorComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('pages', pages);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('keeps the primary action disabled until a page changes', () => {
    const action = fixture.nativeElement.querySelector(
      '.ocr-rot-button--primary'
    ) as HTMLButtonElement;
    expect(action.disabled).toBeTrue();

    component.onFineAngleChange(1.2);
    fixture.detectChanges();

    expect(action.disabled).toBeFalse();
  });

  it('emits only pages whose total rotation changed', () => {
    let saved: readonly SavedPageRotation[] | undefined;
    component.saved.subscribe((value) => (saved = value));

    component.onFineAngleChange(2.4);
    component.applyChanges();

    expect(saved).toEqual([{ id: 'page-1', rotation: 2.4 }]);
  });

  it('shows automatic correction only when a detector is supplied', () => {
    expect(
      fixture.nativeElement.querySelector('.ocr-rot-editor__auto-correct')
    ).toBeNull();

    const detector: AutoDetectRotation = async () => -2;
    fixture.componentRef.setInput('autoDetect', detector);
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('.ocr-rot-editor__auto-correct')
    ).not.toBeNull();
  });

  it('applies the detector result as a fine-angle correction', async () => {
    const detector: AutoDetectRotation = async () => -2.4;
    fixture.componentRef.setInput('autoDetect', detector);

    await component.runAutoCorrection();

    expect(component.activePage()?.rotation).toBe(-2.4);
  });

  it('changes the fine angle with editor keyboard shortcuts', () => {
    const editor = fixture.nativeElement.querySelector(
      '.ocr-rot-editor'
    ) as HTMLElement;
    editor.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })
    );
    fixture.detectChanges();

    expect(component.activePage()?.rotation).toBe(0.1);

    editor.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowRight',
        shiftKey: true,
        bubbles: true,
      })
    );
    fixture.detectChanges();

    expect(component.activePage()?.rotation).toBe(1.1);
  });

  it('navigates pages with bracket shortcuts', () => {
    const editor = fixture.nativeElement.querySelector('.ocr-rot-editor') as HTMLElement;
    editor.dispatchEvent(new KeyboardEvent('keydown', { key: ']', bubbles: true }));
    expect(component.activePage()?.id).toBe('page-2');
    editor.dispatchEvent(new KeyboardEvent('keydown', { key: '[', bubbles: true }));
    expect(component.activePage()?.id).toBe('page-1');
  });

  it('toggles both alignment guides from the fine-tilt controls', () => {
    const button = fixture.nativeElement.querySelector(
      '.ocr-rot-editor__guides'
    ) as HTMLButtonElement;
    expect(button.getAttribute('aria-pressed')).toBe('true');
    button.click();
    fixture.detectChanges();
    expect(button.getAttribute('aria-pressed')).toBe('false');
    expect(fixture.nativeElement.querySelector('.ocr-rot-stage__guides')).toBeNull();
  });

  it('enlarges a small image to fit the stage', async () => {
    const stage = TestBed.createComponent(RotationStageComponent);
    stage.nativeElement.style.width = '300px';
    stage.nativeElement.style.height = '400px';
    stage.detectChanges();
    await stage.whenStable();
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    stage.componentInstance.imageDimensions.set({ width: 50, height: 80 });
    expect(stage.componentInstance.fitScale()).toBeCloseTo(4.6, 1);
    stage.destroy();
  });

  it('preserves fine tilt when orientation changes', () => {
    component.onFineAngleChange(2);
    component.onOrientationChange(90);

    expect(component.activePage()?.rotation).toBe(92);
  });

  it('shows a progress spinner and disables auto-correction while detecting', async () => {
    let finish!: (value: number) => void;
    const detector: AutoDetectRotation = () => new Promise((resolve) => {
      finish = resolve;
    });
    fixture.componentRef.setInput('autoDetect', detector);
    fixture.detectChanges();
    const pending = component.runAutoCorrection();
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector(
      '.ocr-rot-editor__auto-correct'
    ) as HTMLButtonElement;
    expect(button.disabled).toBeTrue();
    expect(button.querySelector('mat-spinner')).not.toBeNull();
    finish(1);
    await pending;
    fixture.detectChanges();
    expect(button.disabled).toBeFalse();
  });

  it('edits the fine angle without changing the page orientation', () => {
    component.onOrientationChange(90);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector(
      'input[type="number"]'
    ) as HTMLInputElement;
    expect(input.min).toBe('-15');
    expect(input.max).toBe('15');
    input.value = '2.3';
    input.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();
    expect(component.activePage()?.rotation).toBe(92.3);
    expect(input.value).toBe('2.3');
  });

  it('places the exact-angle field before the ruler', () => {
    const fineControl = fixture.nativeElement.querySelector(
      '.ocr-rot-editor__fine-control'
    ) as HTMLElement;
    const input = fineControl.querySelector('input[type="number"]') as HTMLInputElement;
    const ruler = fineControl.querySelector('ocr-rotation-angle-ruler') as HTMLElement;

    expect(input.compareDocumentPosition(ruler) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('opens the orientation menu and resets only the active page from the footer', () => {
    fixture.componentRef.setInput('autoDetect', async () => 0);
    fixture.detectChanges();
    const toolbar = fixture.nativeElement.querySelector('.ocr-rot-editor__stage-toolbar') as HTMLElement;
    const trigger = toolbar.querySelector('.ocr-rot-editor__orientation-trigger') as HTMLButtonElement;
    const reset = fixture.nativeElement.querySelector('.ocr-rot-editor__footer .ocr-rot-editor__reset') as HTMLButtonElement;
    expect(toolbar.querySelectorAll('button').length).toBe(2);
    expect(reset.disabled).toBeTrue();
    trigger.click();
    fixture.detectChanges();
    const rotation = document.querySelector('ocr-rotation-orientation-buttons') as HTMLElement;
    const buttons = rotation.querySelectorAll('button');
    expect(buttons.length).toBe(3);
    expect([...buttons].every(button => button.textContent?.includes('°'))).toBeTrue();
    expect([...buttons].every(button => button.querySelector('mat-icon'))).toBeTrue();
    buttons[1].click();
    component.onFineAngleChange(2);
    fixture.detectChanges();
    expect(component.activePage()?.rotation).toBe(92);
    expect(reset.disabled).toBeFalse();
    expect(trigger.querySelector('.ocr-rot-editor__modified-dot')).not.toBeNull();
    component.state.selectPage('page-2');
    component.onFineAngleChange(3);
    component.state.selectPage('page-1');
    fixture.detectChanges();
    reset.click();
    fixture.detectChanges();
    expect(reset.disabled).toBeTrue();
    expect(component.activePage()?.rotation).toBe(0);
    expect(component.state.pages()[1].rotation).toBe(93);
    expect(trigger.querySelector('.ocr-rot-editor__modified-dot')).toBeNull();
    component.state.selectPage('page-2');
    fixture.detectChanges();
    reset.click();
    fixture.detectChanges();
    expect(component.activePage()?.rotation).toBe(90);
    expect(reset.disabled).toBeTrue();
  });

  it('closes the orientation menu with Escape and returns focus', async () => {
    const trigger = fixture.nativeElement.querySelector(
      '.ocr-rot-editor__orientation-trigger'
    ) as HTMLButtonElement;
    trigger.click();
    fixture.detectChanges();
    const menu = document.querySelector('[cdkMenu]') as HTMLElement;
    expect(menu).not.toBeNull();
    menu.dispatchEvent(new KeyboardEvent('keydown', {
      key: 'Escape', keyCode: 27, bubbles: true,
    }));
    fixture.detectChanges();
    await fixture.whenStable();
    expect(document.querySelector('[cdkMenu]')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it('keeps standalone orientation buttons keyboard-focusable', () => {
    const standalone = TestBed.createComponent(OrientationButtonsComponent);
    standalone.detectChanges();
    const buttons = standalone.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>;
    let delta = 0;
    standalone.componentInstance.rotate.subscribe((value) => delta = value);
    expect([...buttons].every(button => button.tabIndex === 0)).toBeTrue();
    buttons[1].click();
    expect(delta).toBe(90);
    standalone.destroy();
  });

  it('keeps rotation when changing the fallback theme', () => {
    component.onFineAngleChange(2.4);
    fixture.componentRef.setInput('theme', 'dark');
    fixture.detectChanges();
    expect(fixture.nativeElement.getAttribute('data-ocr-theme')).toBe('dark');
    expect(component.activePage()?.rotation).toBe(2.4);
    fixture.componentRef.setInput('theme', 'auto');
    fixture.detectChanges();
    expect(fixture.nativeElement.getAttribute('data-ocr-theme')).toBe('auto');
    expect(component.activePage()?.rotation).toBe(2.4);
  });

  it('uses the scan-neutral palette in both fallback themes', () => {
    const probe = document.createElement('span');
    probe.style.color = 'var(--mat-sys-primary)';
    fixture.nativeElement.appendChild(probe);
    expect(component.fallbackTheme()).toBeTrue();
    expect(getComputedStyle(probe).color).toBe('rgb(30, 111, 74)');

    fixture.componentRef.setInput('theme', 'dark');
    fixture.detectChanges();
    expect(getComputedStyle(probe).color).toBe('rgb(52, 168, 114)');
    probe.remove();
  });

  it('inherits parent Material tokens even when the editor theme is set', async () => {
    const parent = document.createElement('div');
    parent.style.setProperty('--mat-sys-primary', 'rgb(1, 2, 3)');
    parent.style.colorScheme = 'light';
    document.body.appendChild(parent);
    const themedFixture = TestBed.createComponent(OcrRotationEditorComponent);
    parent.appendChild(themedFixture.nativeElement);
    themedFixture.componentRef.setInput('pages', pages);
    themedFixture.componentRef.setInput('theme', 'dark');
    themedFixture.detectChanges();
    await themedFixture.whenStable();
    themedFixture.detectChanges();

    expect(themedFixture.componentInstance.fallbackTheme()).toBeFalse();
    expect(getComputedStyle(themedFixture.nativeElement).colorScheme).toBe('light');
    expect(getComputedStyle(themedFixture.nativeElement).getPropertyValue('--mat-sys-primary').trim())
      .toBe('rgb(1, 2, 3)');

    parent.style.removeProperty('--mat-sys-primary');
    await new Promise<void>((resolve) => setTimeout(resolve));
    themedFixture.detectChanges();
    expect(themedFixture.componentInstance.fallbackTheme()).toBeTrue();
    themedFixture.destroy();
    parent.remove();
  });

  it('isolates rotation state between editor instances', async () => {
    const secondFixture = TestBed.createComponent(OcrRotationEditorComponent);
    secondFixture.componentRef.setInput('pages', pages);
    secondFixture.detectChanges();
    await secondFixture.whenStable();
    secondFixture.detectChanges();

    component.onFineAngleChange(4);

    expect(secondFixture.componentInstance.activePage()?.rotation).toBe(0);
    secondFixture.destroy();
  });
});
