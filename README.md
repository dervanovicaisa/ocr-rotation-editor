# Angular OCR Rotation

Angular 22 library for deskewing scanned document pages before OCR. The
standalone editor fits inside a page, drawer, or dialog supplied by the host
application; it does not create its own dialog.

The editor keeps each page's total rotation as one angle, combines quarter-turn
orientation with a fine tilt, and emits only changed page rotations. Automatic
skew detection and OCR remain the host application's responsibility.

## Develop

```sh
npm ci
npm run build:lib
npm run test:lib
npm run typecheck
```

## Showcase

Build the library and run the local demo with three sample scans:

```sh
npm run build:lib
npm run start:showcase
```

Open [http://localhost:4200](http://localhost:4200).

See the [library guide](projects/rotate-lib/README.md) for the public API,
configuration, translations, CSS custom properties, and package instructions.
