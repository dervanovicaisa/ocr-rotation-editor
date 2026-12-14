export interface ApplyRotationOptions {
  backgroundColor?: string;
  mimeType?: string;
  quality?: number;
}

export async function applyRotation(
  source: Blob,
  angle: number,
  options: ApplyRotationOptions = {}
): Promise<Blob> {
  if (!Number.isFinite(angle)) {
    throw new RangeError('Angle must be a finite number.');
  }
  if (
    options.quality !== undefined &&
    (!Number.isFinite(options.quality) ||
      options.quality < 0 ||
      options.quality > 1)
  ) {
    throw new RangeError('quality must be a number between 0 and 1.');
  }
  if (typeof OffscreenCanvas === 'undefined') {
    throw new Error('OffscreenCanvas is not available in this environment.');
  }

  const bitmap = await createImageBitmap(source);
  try {
    const radians = (angle * Math.PI) / 180;
    const cosine = Math.abs(Math.cos(radians));
    const sine = Math.abs(Math.sin(radians));
    const pixelExtent = (value: number): number => {
      const nearestPixel = Math.round(value);
      const tolerance = Number.EPSILON * Math.max(1, value) * 16;
      return Math.abs(value - nearestPixel) <= tolerance
        ? nearestPixel
        : Math.ceil(value);
    };
    const width = pixelExtent(bitmap.width * cosine + bitmap.height * sine);
    const height = pixelExtent(bitmap.width * sine + bitmap.height * cosine);
    const canvas = new OffscreenCanvas(width, height);
    const context = canvas.getContext('2d');

    if (!context) {
      throw new Error('Could not create a 2D OffscreenCanvas context.');
    }

    context.fillStyle = options.backgroundColor ?? '#ffffff';
    context.fillRect(0, 0, width, height);
    context.translate(width / 2, height / 2);
    context.rotate(radians);
    context.drawImage(bitmap, -bitmap.width / 2, -bitmap.height / 2);

    return await canvas.convertToBlob({
      type: options.mimeType ?? (source.type || 'image/png'),
      quality: options.quality,
    });
  } finally {
    bitmap.close();
  }
}
