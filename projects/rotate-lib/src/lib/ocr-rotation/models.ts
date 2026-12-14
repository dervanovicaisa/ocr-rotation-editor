export interface OcrRotationPage {
  id: string;
  src: string | Blob;
  rotation?: number;
}

export interface SavedPageRotation {
  id: string;
  rotation: number;
}

export type AutoDetectRotation = (
  page: OcrRotationPage
) => Promise<number>;

export interface RotationPageView extends Omit<OcrRotationPage, 'rotation'> {
  rotation: number;
  originalRotation: number;
  resolvedSrc: string;
}
