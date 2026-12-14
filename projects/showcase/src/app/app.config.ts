import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { OCR_ROTATION_LOCALE } from 'ocr-rotation-editor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: OCR_ROTATION_LOCALE, useValue: 'en' },
  ]
};
