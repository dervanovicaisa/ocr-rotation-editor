import { Injectable, inject } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';

@Injectable({ providedIn: 'root' })
export class RotationIconsService {
  constructor() {
    const registry = inject(MatIconRegistry);
    const sanitizer = inject(DomSanitizer);
    const icons: Record<string, string> = {
      previous: '<path d="m15 4-8 8 8 8"/>',
      next: '<path d="m9 4 8 8-8 8"/>',
      rotateLeft: '<rect x="8" y="9" width="8" height="10" rx="1"/><path d="M4 9a9 9 0 0 1 14-4M4 5v4h4"/>',
      rotateRight: '<rect x="8" y="9" width="8" height="10" rx="1"/><path d="M20 9A9 9 0 0 0 6 5m14 0v4h-4"/>',
      rotateHalf: '<rect x="9" y="8" width="6" height="8" rx="1"/><path d="M4 9a8 8 0 0 1 14-3m0-3v3h-3M20 15a8 8 0 0 1-14 3m0 3v-3h3"/>',
      reset: '<path d="M4 10a8 8 0 1 1 2 7M4 5v5h5"/>',
      expand: '<path d="m6 9 6 6 6-6"/>',
      straighten: '<path d="M4 6h16M4 10h11M4 14h16M4 18h11"/>',
      guides: '<path d="M3 12h18M12 3v18"/>',
    };
    for (const [name, path] of Object.entries(icons)) {
      registry.addSvgIconLiteralInNamespace(
        'ocr-rotation',
        name,
        sanitizer.bypassSecurityTrustHtml(
          `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`
        )
      );
    }
  }
}
