import { InjectionToken } from '@angular/core';

export type OcrRotationLocale = 'cnr' | 'en';

export interface OcrRotationTranslations {
  eyebrow: string;
  editorLabel: string;
  title: string;
  page: string;
  pages?: string;
  of: string;
  previousPage: string;
  nextPage: string;
  choosePage: string;
  showPage: string;
  modified: string;
  modifiedPage: string;
  noPages: string;
  pageAlt: string;
  orientation: string;
  rotateLeft90: string;
  rotateRight90: string;
  rotate180: string;
  fineTilt: string;
  fineTiltHint: string;
  exactAngle: string;
  reset: string;
  showGuides: string;
  hideGuides: string;
  guideDescription: string;
  automaticCorrection: string;
  correcting: string;
  correctionError: string;
  close: string;
  applyAndRunOcr: string;
  changesSubmitted: string;
  noChanges: string;
  onePageChanged: string;
  manyPagesChanged: string;
  keyboardShortcuts: string;
  loading: string;
  imageError: string;
}

export type OcrRotationTranslationDictionary = Record<
  OcrRotationLocale,
  OcrRotationTranslations
>;

export const DEFAULT_OCR_ROTATION_TRANSLATIONS: OcrRotationTranslationDictionary =
  {
    cnr: {
      eyebrow: 'Priprema skenova',
      editorLabel: 'Uređivač ispravljanja skenova',
      title: 'Priprema skenova za OCR',
      page: 'Strana',
      pages: 'stranica',
      of: 'od',
      previousPage: 'Prethodna strana',
      nextPage: 'Sljedeća strana',
      choosePage: 'Izaberi stranu',
      showPage: 'Prikaži stranu',
      modified: 'Izmijenjeno',
      modifiedPage: 'Strana je izmijenjena',
      noPages: 'Nema stranica za prikaz',
      pageAlt: 'Pregled strane',
      orientation: 'Smjer stranice',
      rotateLeft90: 'Rotiraj ulijevo za 90°',
      rotateRight90: 'Rotiraj udesno za 90°',
      rotate180: 'Rotiraj za 180°',
      fineTilt: 'Fini nagib',
      fineTiltHint: 'Povuci pokazivač ili koristi strelice za precizno poravnanje.',
      exactAngle: 'Tačan ugao',
      reset: 'Poništi',
      showGuides: 'Prikaži vodilje',
      hideGuides: 'Sakrij vodilje',
      guideDescription: 'Poravnaj redove teksta sa vodoravnim vodiljama.',
      automaticCorrection: 'Ispravi nagib',
      correcting: 'Ispravljanje…',
      correctionError: 'Automatsko ispravljanje nije uspjelo',
      close: 'Otkaži',
      applyAndRunOcr: 'Pokreni OCR',
      changesSubmitted: 'Izmjene su proslijeđene aplikaciji.',
      noChanges: 'Nema izmijenjenih stranica',
      onePageChanged: '1 izmijenjena stranica',
      manyPagesChanged: 'izmijenjenih stranica',
      keyboardShortcuts: '← → ±0,1° · Shift + ← → ±1° · [ ] stranice',
      loading: 'Učitavanje slike…',
      imageError: 'Slika se ne može učitati.',
    },
    en: {
      eyebrow: 'Scan preparation',
      editorLabel: 'Scan deskew editor',
      title: 'OCR scan preparation',
      page: 'Page',
      pages: 'pages',
      of: 'of',
      previousPage: 'Previous page',
      nextPage: 'Next page',
      choosePage: 'Choose a page',
      showPage: 'Show page',
      modified: 'Modified',
      modifiedPage: 'Page modified',
      noPages: 'No pages to display',
      pageAlt: 'Page preview',
      orientation: 'Page orientation',
      rotateLeft90: 'Rotate left 90°',
      rotateRight90: 'Rotate right 90°',
      rotate180: 'Rotate 180°',
      fineTilt: 'Fine tilt',
      fineTiltHint: 'Drag the ruler or use the arrow keys to align the text.',
      exactAngle: 'Exact angle',
      reset: 'Reset',
      showGuides: 'Show guides',
      hideGuides: 'Hide guides',
      guideDescription: 'Align text rows with the horizontal guides.',
      automaticCorrection: 'Straighten',
      correcting: 'Correcting…',
      correctionError: 'Automatic correction failed',
      close: 'Cancel',
      applyAndRunOcr: 'Run OCR',
      changesSubmitted: 'Changes sent to the application.',
      noChanges: 'No changed pages',
      onePageChanged: '1 page changed',
      manyPagesChanged: 'pages changed',
      keyboardShortcuts: '← → ±0.1° · Shift + ← → ±1° · [ ] pages',
      loading: 'Loading image…',
      imageError: 'The image could not be loaded.',
    },
  };

export const OCR_ROTATION_LOCALE = new InjectionToken<OcrRotationLocale>(
  'OCR_ROTATION_LOCALE',
  {
    providedIn: 'root',
    factory: () => 'cnr',
  }
);

export const OCR_ROTATION_TRANSLATIONS =
  new InjectionToken<OcrRotationTranslationDictionary>(
    'OCR_ROTATION_TRANSLATIONS',
    {
      providedIn: 'root',
      factory: () => DEFAULT_OCR_ROTATION_TRANSLATIONS,
    }
  );
