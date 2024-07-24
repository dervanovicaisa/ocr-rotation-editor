import { TestBed } from '@angular/core/testing';

import { RotateLibService } from './rotate-lib.service';

describe('RotateLibService', () => {
  let service: RotateLibService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RotateLibService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
