import {
  clampFineAngle,
  normalizeAngle,
  normalizeRotation,
  rotateFine,
  rotateOrientation,
  splitRotation,
} from './angle-utils';

describe('OCR rotation angle utilities', () => {
  it('normalizes angles into the range -180 to 180', () => {
    expect(normalizeAngle(181)).toBe(-179);
    expect(normalizeAngle(360)).toBe(0);
    expect(normalizeAngle(-360)).toBe(0);
  });

  it('separates orientation from fine tilt', () => {
    expect(splitRotation(89)).toEqual({ orientation: 90, fine: -1 });
    expect(splitRotation(-89)).toEqual({ orientation: -90, fine: 1 });
  });

  it('keeps normalized rotations within the fine-tilt limits', () => {
    expect(clampFineAngle(20)).toBe(15);
    expect(clampFineAngle(-20)).toBe(-15);
    expect(normalizeRotation(47)).toBe(75);
  });

  it('preserves fine tilt when orientation changes', () => {
    expect(rotateOrientation(88, 90)).toBe(178);
    expect(rotateOrientation(88, 180)).toBe(-92);
  });

  it('adjusts fine tilt without changing page orientation', () => {
    expect(rotateFine(89, -0.5)).toBe(88.5);
    expect(rotateFine(89, -20)).toBe(75);
  });

  it('rejects non-finite angles', () => {
    expect(() => normalizeAngle(Number.NaN)).toThrowError(RangeError);
  });
});
