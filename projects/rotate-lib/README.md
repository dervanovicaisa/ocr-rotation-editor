# Angular OCR Rotation

Standalone Angular components and helpers for straightening scanned document
pages before OCR. The editor fills its host container; it does not create a
dialog or depend on Angular Material.

## Compatibility

- Angular `@angular/core` and `@angular/common` `^22.0.0`
- Browser support for `ResizeObserver`; `applyRotation` additionally requires
  `OffscreenCanvas` and `createImageBitmap`

## Install

```sh
npm install angular-image-rotation
```

## Quick start

Import the standalone editor and pass pages with unique IDs. `src` can be a
browser-loadable URL or a `Blob`.

```ts
import { Component } from '@angular/core';
import {
  OCR_ROTATION_LOCALE,
  OcrRotationEditor,
  provideRotationConfig,
} from 'angular-image-rotation';
import type {
  AutoDetectRotation,
  OcrRotationPage,
  SavedPageRotation,
} from 'angular-image-rotation';

@Component({
  selector: 'app-scan-editor',
  standalone: true,
  imports: [OcrRotationEditor],
  providers: [
    { provide: OCR_ROTATION_LOCALE, useValue: 'en' },
    provideRotationConfig({ fineRange: 15, step: 0.1, showGuides: true }),
  ],
  template: `
    <ocr-rotation-editor
      [pages]="pages"
      [autoDetect]="autoDetect"
      (saved)="handleSaved($event)"
      (closed)="closeEditor()"
    />
  `,
})
export class ScanEditorComponent {
  readonly pages: readonly OcrRotationPage[] = [
    { id: 'invoice-front', src: '/scans/invoice-front.png' },
    { id: 'invoice-back', src: '/scans/invoice-back.png' },
  ];

  readonly autoDetect: AutoDetectRotation = async (page) => {
    // Replace this sample value with the OCR pipeline's skew detector.
    return page.id === 'invoice-front' ? -2.4 : 0;
  };

  handleSaved(pages: readonly SavedPageRotation[]): void {
    // Persist these angles and start the host application's OCR workflow.
  }

  closeEditor(): void {
    // Hide the component in the host application.
  }
}
```

The callback's returned number is a correction delta in degrees, added to the
page's current fine tilt. Detection and OCR are intentionally left to the host
application. The editor's main action emits changed angles; the host decides
when to persist them and run OCR.

`OcrRotationPage.rotation` is the initial total rotation in degrees. Rotation is
kept as one number per page; orientation changes preserve the fine tilt. Legal
angles are quarter-turn orientations with a fine adjustment inside the
configured range. Values outside those intervals are normalized to the nearest
legal angle.

## API

| Export | Purpose |
| --- | --- |
| `OcrRotationEditor` | Standalone, OnPush editor component |
| `PageRail` | Standalone page thumbnail navigation |
| `RotationStage` | Standalone image stage with fitted rotation and guides |
| `AngleRuler` | Standalone canvas ruler; `value` is a two-way model |
| `OrientationButtons` | Standalone 90°/180° controls |
| `OcrRotationPage` | `{ id: string; src: string \| Blob; rotation?: number }` |
| `AutoDetectRotation` | `(page) => Promise<number>` correction callback |
| `SavedPageRotation` | `{ id: string; rotation: number }` |
| `applyRotation` | Rotate a `Blob` to a new, expanded image canvas |
| `provideRotationConfig` | Configure fine range, step and guide visibility |
| `OCR_ROTATION_LOCALE` | Select `cnr` (default) or `en` |
| `OCR_ROTATION_TRANSLATIONS` | Override the default Cnr/English dictionary |

`OcrRotationEditor` inputs:

| Input | Type | Description |
| --- | --- | --- |
| `pages` | `readonly OcrRotationPage[]` | Required pages, each with a unique ID |
| `autoDetect` | `AutoDetectRotation \| undefined` | Optional detector; its button is hidden when absent |

Outputs:

| Output | Type | Description |
| --- | --- | --- |
| `saved` | `readonly SavedPageRotation[]` | Only pages whose total rotation changed |
| `closed` | `void` | Requests that the host hide or destroy the editor |

`AngleRuler` accepts `value`/`valueChange`, `min`, `max`, `step` and `disabled`.
It supports pointer dragging, the wheel, arrow keys, Home and End. Its canvas
uses `role="slider"` and exposes the current value through ARIA attributes.

`applyRotation(blob, angle, options?)` supports `backgroundColor`, `mimeType` and
`quality`. It expands the output canvas so rotated edges are not cropped and
does not mutate the source blob. It rejects invalid angles and environments
without `OffscreenCanvas`.

## Controls and accessibility

- Orientation buttons rotate by −90°, +90° or 180° without losing fine tilt.
- The ruler adjusts tilt in `step` increments; defaults are ±15° and 0.1°.
- `←` / `→` adjust by one step; `Shift` + `←` / `→` adjust by 1°.
- `[` / `]` select the previous/next page.
- Pointer and touch dragging work on the ruler; all controls are keyboard
  focusable and have visible focus.
- `ResizeObserver` keeps the canvas ruler and fitted image responsive. The
  ruler draws with `requestAnimationFrame`; browser-only setup runs in
  `afterNextRender`.
- Blob-backed page URLs are revoked when input pages are replaced or the editor
  is destroyed.

The library has no global styles, fixed font family, dialog dependency, or UI
library dependency. It inherits the consumer's font and scopes styles to its
components. Light and dark themes follow `prefers-color-scheme`; set
`data-theme="light"` or `data-theme="dark"` on the editor or an ancestor to
override it.

## CSS custom properties

Every library custom property starts with `--ocr-rot-`. Override them on
`ocr-rotation-editor` or an ancestor to theme the editor.

| Group | Variables |
| --- | --- |
| Colors | `--ocr-rot-color-bg`, `--ocr-rot-color-surface`, `--ocr-rot-color-control`, `--ocr-rot-color-control-hover`, `--ocr-rot-color-text`, `--ocr-rot-color-text-muted`, `--ocr-rot-color-border`, `--ocr-rot-color-border-strong`, `--ocr-rot-color-accent`, `--ocr-rot-color-accent-hover`, `--ocr-rot-color-accent-contrast`, `--ocr-rot-color-focus`, `--ocr-rot-color-danger`, `--ocr-rot-color-thumbnail`, `--ocr-rot-color-page-number`, `--ocr-rot-color-page-number-text`, `--ocr-rot-color-stage`, `--ocr-rot-color-stage-center`, `--ocr-rot-color-guide`, `--ocr-rot-color-ruler`, `--ocr-rot-color-ruler-tick`, `--ocr-rot-color-ruler-label`, `--ocr-rot-color-shadow` |
| Spacing and sizing | `--ocr-rot-space-1` through `--ocr-rot-space-4`, `--ocr-rot-space-6`, `--ocr-rot-rail-width`, `--ocr-rot-size-controls-orientation-column`, `--ocr-rot-size-controls-ruler-column`, `--ocr-rot-size-exact-input-min`, `--ocr-rot-size-guide-hint`, `--ocr-rot-size-control`, `--ocr-rot-size-icon`, `--ocr-rot-size-page-number`, `--ocr-rot-size-thumb-compact`, `--ocr-rot-size-thumb-compact-block`, `--ocr-rot-size-ruler`, `--ocr-rot-size-stage-min` |
| Typography | `--ocr-rot-font-size-xs`, `--ocr-rot-font-size-sm`, `--ocr-rot-font-size-lg`, `--ocr-rot-letter-spacing-eyebrow`, `--ocr-rot-line-height-normal`, `--ocr-rot-line-height-tight` |
| Shape and motion | `--ocr-rot-radius-xs`, `--ocr-rot-radius-sm`, `--ocr-rot-radius-md`, `--ocr-rot-radius-lg`, `--ocr-rot-radius-pill`, `--ocr-rot-border-width`, `--ocr-rot-focus-width`, `--ocr-rot-focus-offset`, `--ocr-rot-guide-gap`, `--ocr-rot-guide-line`, `--ocr-rot-shadow-y`, `--ocr-rot-shadow-blur`, `--ocr-rot-motion-duration` |

## Local demo and development

The showcase has three local scans: skewed, rotated 90°, and nearly level. Its
auto-correction callback is deliberately a sample; it does not perform OCR or
image analysis.

```sh
npm ci
npm run build:lib
npm run test:lib
npm run typecheck
npm run start:showcase
```

Open [http://localhost:4200](http://localhost:4200).

## Package

The package peers on Angular core/common and keeps only the existing lightweight
`tslib` runtime helper in dependencies. It is distributed under the MIT license.

```sh
npm run build:lib
cd dist/angular-image-rotation
npm pack --dry-run
```
