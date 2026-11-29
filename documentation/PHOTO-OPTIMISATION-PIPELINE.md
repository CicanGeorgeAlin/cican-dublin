# CICAN Dublin — Lightweight photograph pipeline

**Status:** WebP generation added to the founder Field Recorder on feature/photo-optimisation-v1. This is a staged implementation; it does not claim that existing third-party reference URLs have been downloaded or converted.

## Preservation rule

The selected source photograph is retained byte-for-byte in the device-local encrypted vault. Image conversion creates separate derivatives and never replaces or edits the original. The encrypted vault backup retains the originals and generated derivatives.

## Automatic derivatives

| Variant | Maximum long edge | Target size | Intended use |
|---|---:|---:|---|
| WebP detail | 1,440 px | 120 KB | Place page / detail viewer |
| WebP thumbnail | 360 px | 18 KB | Map preview / compact cards |

The browser encoder reduces quality and then dimensions in bounded steps when a file exceeds its target. These are size targets, not guarantees: highly detailed images, fine inscriptions, foliage and noisy night photographs can remain larger. The actual byte count and dimensions are stored with each field observation.

## Field workflow

1. Select a JPEG, PNG or WebP still photograph on the Pixel 6.
2. Keep the original in memory for encrypted storage.
3. Generate detail and thumbnail WebP variants using the browser's image decoder and canvas encoder.
4. Encrypt all three image files independently in IndexedDB.
5. Save the field observation with each derivative's MIME type, dimensions and byte size.
6. Export a V2 review handoff containing only the WebP derivatives. The original remains in the encrypted vault backup.
7. Review the handoff and rights/access information before any public publication.

Animated and unsupported image formats are rejected rather than silently flattened. Canvas-derived images do not retain EXIF metadata; capture context is recorded separately in the field observation, while the untouched original retains its source metadata.

## Important boundaries

- GitHub Pages is static hosting; the recorder still does not upload to a server.
- A handoff is not an approval to publish. Founder review and image-rights checks remain mandatory.
- Third-party images must not be copied into the archive unless their individual reuse terms allow it.
- Existing external image URLs are not automatically mirrored or replaced by this change.
- Public map and place-page integration is a separate controlled import/publishing step.
- Do not put a GitHub token in browser JavaScript.

## Verification

The quality workflow runs scripts/test-photo-optimisation.mjs and checks field/field.js syntax. These checks verify the configured preservation, derivative, encryption, handoff and metadata contracts. A real-device test on the Pixel 6 is still required to measure actual image sizes and inspect legibility, especially inscriptions and night photographs.
