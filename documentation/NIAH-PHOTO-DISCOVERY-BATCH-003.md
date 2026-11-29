# NIAH Photo Discovery — Batch 003

**Date:** 29 November 2026  
**Scope:** Add verified NIAH gallery references to the CICAN archive staging website  
**Branch:** `feature/niah-photo-discovery-autopilot-20261129`

## Results

| Measure | Result |
|---|---:|
| NIAH records researched in this implementation batch | 4 |
| Unique NIAH photographs previously opened and visually inspected | 19 |
| Exact NIAH gallery matches | 19 |
| Existing CICAN archive records updated | 4 |
| New reference-image entries now available to website | 19 |
| New image files copied into repository | 0 |
| New image-manifest size | 29,897 bytes (about 29.2 KiB) |
| Full-resolution photographs downloaded | 0 |
| Production deployment | Not performed |

## Website records updated

- `DUB-BLD-0055` — Clontarf Promenade bandstand, NIAH 50030149: 2 new official NIAH gallery images.
- `DUB-BLD-3813` — 5 Castle Avenue, NIAH 50030152: 4 new official NIAH gallery images.
- `DUB-BLD-0047` — Clontarf Castle gate lodge, NIAH 50030163: 8 new official NIAH gallery images.
- `DUB-BLD-0059` — Clontarf Garda Station, NIAH 50030274: 5 new official NIAH gallery images.

The 19 individual files were previously opened and visually inspected in the NIAH registration-number galleries. Each entry preserves its exact registration number, direct 800px NIAH preview URL, official record page, image role, source credit and NIAH terms link. No founder-original status is claimed.

## Website implementation

The primary 10.9 MB visual inventory could not safely be replaced in one GitHub contents API write. To avoid a risky rewrite of this large production data file, the 19 references were placed in a small additive overlay: `data/niah-photo-additions.json`.

The following website consumers now merge the overlay into the existing visual records at runtime/build time:

- `archive.html` — archive cards and record detail galleries.
- `preview/app/app.js` — map marker imagery and place detail/photo gallery.
- `scripts/generate-seo-pages.mjs` — generated individual place pages.

Both service workers now include the additive manifest in their cache shell:
- `service-worker.js`
- `preview/service-worker.js`

The archive continues to use the original NIAH 800px preview image URLs. This avoids copying large full-resolution files into the GitHub repository. The additive JSON itself is approximately 29.2 KiB. Existing archive image elements use lazy loading; map marker thumbnails use lazy loading and asynchronous decoding. Images are fetched from NIAH only when the relevant page/card/marker needs them.

## Rights

The NIAH terms state educational/private use with NIAH credit and require prior written agreement for commercial use. These are third-party references and not CC BY images. No full-size image files were re-hosted. The website entries include attribution and terms links; commercial reuse remains subject to written permission.

## Integrity / safety

- No archive IDs, coordinates, historical facts or founder-photo fields changed.
- No existing Commons references were removed.
- Duplicate URLs are filtered during merge.
- The large original `data/visual-assets.json` and `data/sources.json` files remain untouched.
- Changes are staged in a draft PR. No production Pages deployment or merge was performed.

## Validation

GitHub Actions runs triggered by the staged commits are being checked for JavaScript syntax, archive data integrity and quality-gate results. Final pass/fail status will be recorded after the runs complete.

## Next batch

Continue beyond the four Clontarf registrations and prioritise bulk extraction from the official NIAH Buildings Open Data `IMAGE_LINK` / `WEBSITE_LINK` fields and the National Thatch Census `Image_Link` field. Continue adding verified references through the compact overlay to avoid repeatedly rewriting the 10.9 MB base visual inventory.
