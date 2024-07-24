import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RotateLibComponent } from './../rotate-lib.component';

describe('RotateLibComponent', () => {
  let component: RotateLibComponent;
  let fixture: ComponentFixture<RotateLibComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RotateLibComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RotateLibComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
