# CICAN Dublin — Founder Photo Publishing

**Architecture:** Photo Archive V1 (production code on GitHub Pages; first live upload test pending)

## Field workflow

1. Open the CICAN Photo Uploader on the phone.
2. Connect GitHub using the one-time GitHub App Device Flow.
3. Search for the existing archive record and select it.
4. Confirm that the photograph was taken by the founder and may be published.
5. Capture the photograph.
6. The browser re-encodes it as WebP, with two WebP variants: a 1,280 px full image (55 KB target, 64 KB maximum) and a 360 px thumbnail (12 KB target, 16 KB maximum), with an 80 KB combined ceiling. Canvas re-encoding removes EXIF metadata.
7. The full WebP and thumbnail are added under `assets/founder-photos/{object-id}/` as `-full.webp` and `-thumb.webp` files.
8. Its metadata is written to `data/photo-index/by-object/{object-id}.json` in the same atomic Git commit as both image variants.
9. The archive detail and map preview retrieve that small index only when the matching record is opened or selected.

## Storage model

- `assets/founder-photos/{object-id}/`: published WebP image.
- `data/photo-index/by-object/{object-id}.json`: per-record photo metadata.
- `schemas/founder-photo.schema.json`: photo metadata contract.
- `schemas/founder-photo-index.schema.json`: per-record index contract.
- `photos/originals/`: reserved for separately preserved original photographs; originals are not uploaded by the public uploader.

Both image variants and their per-location index are published together in one Git tree commit, so the website cannot see an image without its index or vice versa. The legacy `data/founder-photos.json` remains untouched for backward compatibility but is no longer loaded by the archive or updated by the V1 uploader.

## Why indexes are per location

The archive no longer downloads a global photo manifest on startup. Opening a record or selecting its map preview requests only its own index. This keeps initial page loading independent of the total number of photographs and avoids rewriting one growing global manifest after every upload.

## Free-hosting budget

V1 targets one primary founder photograph per archive record. The target image size is 55 KB; the hard ceiling is 80 KB. For 7,535 photographs, the target image storage is approximately 405 MiB (425 MB), and the hard-ceiling estimate is approximately 589 MiB (618 MB). The existing repository tree is approximately 184 MiB before photographs, so the target combined estimate is approximately 677 MiB and the conservative maximum estimate is approximately 773 MiB. These are planning estimates, not the measured GitHub Pages artifact. Measure the actual published site before bulk upload and retain a safety margin below the 1 GB Pages limit.

V1 intentionally does not promise unlimited additional angles per location. A multi-image gallery or external storage provider requires a separately reviewed capacity plan and explicit approval before any paid service is enabled.

## Security and provenance

- Only existing archive IDs can be selected.
- Maximum source file size: 15 MB.
- Published image format: WebP.
- Maximum combined published variants: 80 KB (full image ≤64 KB; thumbnail ≤16 KB).
- EXIF metadata is removed during browser re-encoding.
- Rights confirmation is required.
- The GitHub token remains in page memory only.
- Never put a GitHub App client secret or personal access token in the website.
- Preserve the original image separately; the website stores only the compressed derivative.
- Do not photograph people, private interiors, restricted areas or anything where publication would violate privacy or access rules.

## Verification

- Automated tests check the no-GPS contract, WebP generation, per-location indexes, atomic image/index commits, rights confirmation and lazy archive loading.
- A real Pixel 6 camera test and first authorised upload are required before the workflow can be called production-verified.
