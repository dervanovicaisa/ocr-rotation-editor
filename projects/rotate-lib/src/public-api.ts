export {
  OcrRotationEditorComponent as OcrRotationEditor,
} from './lib/ocr-rotation/ocr-rotation-editor.component';
export { PageRailComponent as PageRail } from './lib/ocr-rotation/page-rail.component';
export {
  RotationStageComponent as RotationStage,
} from './lib/ocr-rotation/rotation-stage.component';
export {
  AngleRulerComponent as AngleRuler,
} from './lib/ocr-rotation/angle-ruler.component';
export {
  OrientationButtonsComponent as OrientationButtons,
} from './lib/ocr-rotation/orientation-buttons.component';

export {
  clampFineAngle,
  composeRotation,
  normalizeAngle,
  normalizeRotation,
  rotateFine,
  rotateOrientation,
  splitRotation,
} from './lib/ocr-rotation/angle-utils';
export type { RotationParts } from './lib/ocr-rotation/angle-utils';

export { applyRotation } from './lib/ocr-rotation/apply-rotation';
export type { ApplyRotationOptions } from './lib/ocr-rotation/apply-rotation';

export {
  DEFAULT_ROTATION_CONFIG,
  OCR_ROTATION_CONFIG,
  provideRotationConfig,
} from './lib/ocr-rotation/rotation-config';
export type { RotationConfig } from './lib/ocr-rotation/rotation-config';

export {
  DEFAULT_OCR_ROTATION_TRANSLATIONS,
  OCR_ROTATION_LOCALE,
  OCR_ROTATION_TRANSLATIONS,
} from './lib/ocr-rotation/translations';
export type {
  OcrRotationLocale,
  OcrRotationTranslationDictionary,
  OcrRotationTranslations,
} from './lib/ocr-rotation/translations';

export type {
  AutoDetectRotation,
  OcrRotationPage,
  SavedPageRotation,
} from './lib/ocr-rotation/models';
