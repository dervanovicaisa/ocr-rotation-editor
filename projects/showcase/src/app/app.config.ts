import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { OCR_ROTATION_LOCALE } from 'angular-image-rotation';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: OCR_ROTATION_LOCALE, useValue: 'en' },
  ]
};
