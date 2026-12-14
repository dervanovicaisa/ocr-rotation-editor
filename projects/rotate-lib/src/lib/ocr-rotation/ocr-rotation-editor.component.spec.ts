import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OcrRotationEditorComponent } from './ocr-rotation-editor.component';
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

  it('preserves fine tilt when orientation changes', () => {
    component.onFineAngleChange(2);
    component.onOrientationChange(90);

    expect(component.activePage()?.rotation).toBe(92);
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
