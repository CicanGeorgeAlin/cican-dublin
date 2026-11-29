# CICAN Dublin — Founder Photo Publishing

**Architecture:** Photo Archive V1 (development branch)

## Field workflow

1. Open the CICAN Photo Uploader on the phone.
2. Connect GitHub using the one-time GitHub App Device Flow.
3. Search for the existing archive record and select it.
4. Confirm that the photograph was taken by the founder and may be published.
5. Capture the photograph.
6. The browser re-encodes it as WebP, with a 1,280 px maximum long edge, a 55 KB target and a 80 KB hard publication ceiling. Canvas re-encoding removes EXIF metadata.
7. The WebP file is added under `assets/founder-photos/{object-id}/`.
8. Its metadata is written to `data/photo-index/by-object/{object-id}.json` in the same atomic Git commit as the image.
9. The archive retrieves that small index only when the matching record is opened.

## Storage model

- `assets/founder-photos/{object-id}/`: published WebP image.
- `data/photo-index/by-object/{object-id}.json`: per-record photo metadata.
- `schemas/founder-photo.schema.json`: photo metadata contract.
- `schemas/founder-photo-index.schema.json`: per-record index contract.
- `photos/originals/`: reserved for separately preserved original photographs; originals are not uploaded by the public uploader.

The image and its per-location index are published together in one Git tree commit, so the website cannot see an image without its index or vice versa. The legacy `data/founder-photos.json` remains untouched for backward compatibility but is no longer loaded by the archive or updated by the V1 uploader.

## Why indexes are per location

The archive no longer downloads a global photo manifest on startup. Opening a record requests only its own index. This keeps initial page loading independent of the total number of photographs and avoids rewriting one growing global manifest after every upload.

## Free-hosting budget

V1 targets one primary founder photograph per archive record. The target image size is 55 KB; the hard ceiling is 80 KB. For 7,535 photographs:

- At the target: approximately 414 MB.
- At the hard ceiling: approximately 678 MB.

These are image-only estimates, not measured deployment sizes. The complete published site must be measured before the full collection is uploaded. GitHub Pages has a 1 GB published-site limit. Keep a safety margin and stop publication before approaching that limit. The GitHub repository and Pages deployment limits must be monitored; free hosting is not unlimited.

V1 intentionally does not promise unlimited additional angles per location. A multi-image gallery or external storage provider requires a separately reviewed capacity plan and explicit approval before any paid service is enabled.

## Security and provenance

- Only existing archive IDs can be selected.
- Maximum source file size: 15 MB.
- Published image format: WebP.
- Maximum published derivative: 80 KB.
- EXIF metadata is removed during browser re-encoding.
- Rights confirmation is required.
- The GitHub token remains in page memory only.
- Never put a GitHub App client secret or personal access token in the website.
- Preserve the original image separately; the website stores only the compressed derivative.
- Do not photograph people, private interiors, restricted areas or anything where publication would violate privacy or access rules.

## Verification required before production

- Run the photo uploader automated tests.
- Validate a sample per-record index against the JSON schema.
- Confirm that opening the archive does not request photo indexes globally.
- Confirm that opening one record requests only that record's index.
- Test one authorised upload on the Pixel 6.
- Measure the deployed site size and check GitHub Pages limits.
- Keep production unchanged until the development branch passes verification.
