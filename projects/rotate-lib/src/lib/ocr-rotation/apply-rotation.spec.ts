import { applyRotation } from './apply-rotation';

describe('applyRotation', () => {
  it('expands the output canvas to keep a rotated image inside its bounds', async () => {
    const sourceCanvas = new OffscreenCanvas(2, 1);
    const context = sourceCanvas.getContext('2d');
    if (!context) {
      throw new Error('Could not create a test canvas context.');
    }
    context.fillStyle = '#ff0000';
    context.fillRect(0, 0, 2, 1);

    const source = await sourceCanvas.convertToBlob({ type: 'image/png' });
    const result = await applyRotation(source, 90, {
      backgroundColor: '#ffffff',
    });
    const bitmap = await createImageBitmap(result);

    expect(bitmap.width).toBe(1);
    expect(bitmap.height).toBe(2);
    expect(result.type).toBe('image/png');
    bitmap.close();
  });

  it('rejects invalid rotation angles', async () => {
    const source = new Blob(['image']);
    await expectAsync(applyRotation(source, Number.NaN)).toBeRejectedWithError(
      RangeError
    );
  });
});
