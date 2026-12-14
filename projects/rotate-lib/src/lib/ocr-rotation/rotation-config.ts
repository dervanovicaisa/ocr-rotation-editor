import { InjectionToken, Provider } from '@angular/core';

export interface RotationConfig {
  fineRange: number;
  step: number;
  showGuides: boolean;
}

export const DEFAULT_ROTATION_CONFIG: RotationConfig = {
  fineRange: 15,
  step: 0.1,
  showGuides: true,
};

export const OCR_ROTATION_CONFIG = new InjectionToken<RotationConfig>(
  'OCR_ROTATION_CONFIG',
  {
    providedIn: 'root',
    factory: () => DEFAULT_ROTATION_CONFIG,
  }
);

export function provideRotationConfig(
  config: Partial<RotationConfig>
): Provider {
  const value = { ...DEFAULT_ROTATION_CONFIG, ...config };
  if (
    !Number.isFinite(value.fineRange) ||
    value.fineRange <= 0 ||
    value.fineRange > 45
  ) {
    throw new RangeError('fineRange must be greater than 0 and at most 45.');
  }
  if (!Number.isFinite(value.step) || value.step <= 0) {
    throw new RangeError('step must be greater than 0.');
  }

  return { provide: OCR_ROTATION_CONFIG, useValue: value };
}
