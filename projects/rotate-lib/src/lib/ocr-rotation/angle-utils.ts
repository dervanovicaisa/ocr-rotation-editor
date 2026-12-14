export interface RotationParts {
  orientation: number;
  fine: number;
}

function assertFinite(value: number, name: string): void {
  if (!Number.isFinite(value)) {
    throw new RangeError(`${name} must be a finite number.`);
  }
}

function assertFineRange(range: number): void {
  assertFinite(range, 'Fine range');
  if (range <= 0 || range > 45) {
    throw new RangeError('Fine range must be greater than 0 and at most 45.');
  }
}

export function normalizeAngle(angle: number): number {
  assertFinite(angle, 'Angle');
  const normalized = ((angle + 180) % 360 + 360) % 360 - 180;
  const rounded = Number(normalized.toFixed(10));
  return Object.is(rounded, -0) ? 0 : rounded;
}

export function clampFineAngle(angle: number, range = 15): number {
  assertFinite(angle, 'Fine angle');
  assertFineRange(range);
  return Math.min(range, Math.max(-range, angle));
}

export function splitRotation(
  angle: number,
  fineRange = 15
): RotationParts {
  assertFineRange(fineRange);
  const normalized = normalizeAngle(angle);
  const orientation = Math.round(normalized / 90) * 90;
  return {
    orientation,
    fine: clampFineAngle(Number((normalized - orientation).toFixed(10)), fineRange),
  };
}

export function normalizeRotation(angle: number, fineRange = 15): number {
  const parts = splitRotation(angle, fineRange);
  return normalizeAngle(parts.orientation + parts.fine);
}

export function composeRotation(
  orientation: number,
  fine: number,
  fineRange = 15
): number {
  assertFinite(orientation, 'Orientation');
  if (Math.abs(orientation / 90 - Math.round(orientation / 90)) > 1e-8) {
    throw new RangeError('Orientation must be a multiple of 90 degrees.');
  }
  return normalizeAngle(
    Math.round(orientation / 90) * 90 + clampFineAngle(fine, fineRange)
  );
}

export function rotateOrientation(
  angle: number,
  delta: number,
  fineRange = 15
): number {
  assertFinite(delta, 'Orientation delta');
  if (Math.abs(delta / 90 - Math.round(delta / 90)) > 1e-8) {
    throw new RangeError('Orientation delta must be a multiple of 90 degrees.');
  }
  const parts = splitRotation(angle, fineRange);
  return composeRotation(parts.orientation + delta, parts.fine, fineRange);
}

export function rotateFine(
  angle: number,
  delta: number,
  fineRange = 15
): number {
  assertFinite(delta, 'Fine angle delta');
  const parts = splitRotation(angle, fineRange);
  return composeRotation(parts.orientation, parts.fine + delta, fineRange);
}
