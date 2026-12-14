# OCR Rotation Editor

Standalone Angular components and helpers for straightening scanned document
pages before OCR. The editor fills its host container; it does not create a
dialog.

## Compatibility

- Angular `@angular/core` and `@angular/common` `^22.0.0`
- Angular Material and CDK `^22.3.3`, with their Angular Forms, platform-browser
  and RxJS peer dependencies
- Browser support for `ResizeObserver`; `applyRotation` additionally requires
  `OffscreenCanvas` and `createImageBitmap`

## Install

```sh
npm install ocr-rotation-editor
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
} from 'ocr-rotation-editor';
import type {
  AutoDetectRotation,
  OcrRotationPage,
  SavedPageRotation,
} from 'ocr-rotation-editor';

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
| `theme` | `'light' \| 'dark' \| 'auto'` | Fallback theme when no parent Material tokens are present; defaults to `light` |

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

- The orientation menu rotates by −90°, +90° or 180° without losing fine tilt.
- Reset in the footer restores the active page's original rotation and tilt.
- The ruler adjusts tilt in `step` increments; defaults are ±15° and 0.1°.
- The exact-angle field edits the fine tilt, preserving the page orientation.
- `←` / `→` adjust by one step; `Shift` + `←` / `→` adjust by 1°.
- `[` / `]` select the previous/next page.
- Pointer and touch dragging work on the ruler; all controls are keyboard
  focusable and have visible focus.
- `ResizeObserver` keeps the canvas ruler and fitted image responsive. The
  ruler draws with `requestAnimationFrame`; browser-only setup runs in
  `afterNextRender`.
- Blob-backed page URLs are revoked when input pages are replaced or the editor
  is destroyed.

The editor uses Angular Material 3 controls without opening a dialog. Its
fallback theme is scoped to the editor; the `theme` input defaults to `light`
and supports `dark` and `auto`. If the parent defines `--mat-sys-primary`, the
editor inherits the parent's Material system tokens and color scheme instead;
in that case the parent controls the theme and the input does not override it.
For example, an application can define its own palette:

```scss
@use '@angular/material' as mat;

html {
  @include mat.theme((
    color: (primary: mat.$green-palette, tertiary: mat.$violet-palette),
    density: 0,
  ));
  color-scheme: light;
}
```

Set the parent's `color-scheme` to `dark` or `light dark` for dark or system
mode. The demo shows both a page container and a Material dialog. The save
notification confirms that changes were sent to the host, not that they were
persisted.

### Demo contrast measurements

The showcase uses the same scan-neutral Material palette as the fallback
theme. These measurements use computed CSS colors and the WCAG
relative-luminance formula:

| Color pair | Light | Dark |
| --- | ---: | ---: |
| Text / surface | 17.55:1 | 15.23:1 |
| Secondary text / surface | 6.44:1 | 6.85:1 |
| Ruler labels / ruler | 14.69:1 | 13.48:1 |
| Ruler ticks / ruler | 5.39:1 | 3.23:1 |
| Focus outline / surface | 17.55:1 | 15.23:1 |
| Primary action text / background | 6.13:1 | 6.22:1 |

These are nominal color-pair measurements, not a complete accessibility audit.
The single-pixel guides use difference blending to remain visible against both
light and dark image areas; their contrast depends on the underlying scan.
The light ruler uses the darker secondary-text color for its ticks because the
lighter outline color falls below 3:1 on the ruler. Scan contents,
anti-aliasing, custom tokens and host themes can affect the actual result and
should be checked by the consuming application.

## CSS custom properties

Every library custom property starts with `--ocr-rot-`. Override them on
`ocr-rotation-editor` or an ancestor to theme the editor.

| Group | Variables |
| --- | --- |
| Colors | `--ocr-rot-color-bg`, `--ocr-rot-color-surface`, `--ocr-rot-color-control`, `--ocr-rot-color-text`, `--ocr-rot-color-text-muted`, `--ocr-rot-color-border`, `--ocr-rot-color-accent`, `--ocr-rot-color-focus`, `--ocr-rot-color-danger`, `--ocr-rot-color-stage`, `--ocr-rot-color-guide`, `--ocr-rot-color-ruler`, `--ocr-rot-color-ruler-tick`, `--ocr-rot-color-ruler-label`, `--ocr-rot-color-shadow` |
| Spacing and sizing | `--ocr-rot-space-1` through `--ocr-rot-space-4`, `--ocr-rot-space-6`, `--ocr-rot-rail-width`, `--ocr-rot-size-thumb-compact-block`, `--ocr-rot-size-ruler`, `--ocr-rot-size-stage-min` |
| Typography | `--ocr-rot-font-size-xs`, `--ocr-rot-font-size-sm`, `--ocr-rot-font-size-lg`, `--ocr-rot-line-height-normal` |
| Shape and motion | `--ocr-rot-radius-xs`, `--ocr-rot-radius-sm`, `--ocr-rot-radius-md`, `--ocr-rot-radius-lg`, `--ocr-rot-radius-pill`, `--ocr-rot-border-width`, `--ocr-rot-focus-width`, `--ocr-rot-focus-offset`, `--ocr-rot-guide-line`, `--ocr-rot-shadow-y`, `--ocr-rot-shadow-blur`, `--ocr-rot-motion-duration` |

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

The package peers on Angular core/common/forms/platform-browser, Material, CDK
and RxJS, and keeps only `tslib` in dependencies. It is distributed under the
MIT license.

```sh
npm run build:lib
cd dist/ocr-rotation-editor
npm pack --dry-run
```
