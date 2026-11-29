# CICAN Dublin — Photo Archive Architecture V1

**Status:** Merged into `main` in commit `fb85f9a`; first authorised Pixel 6 upload still requires a live user-side test.

## Objective

Prepare the existing archive to accept founder photographs without downloading thousands of images when a visitor opens the website. Preserve the current map and archive experience. Do not upload the 7,535-photo collection until the architecture and capacity checks pass.

## Architecture

1. GitHub Pages serves the existing static website.
2. The existing archive catalogue remains the source of archive object IDs and provenance.
3. Each published photograph is a compact WebP derivative stored under `assets/founder-photos/{object-id}/`.
4. Each archive object has a small photo index at `data/photo-index/by-object/{object-id}.json`.
5. Both image variants and their per-location index are published together in one atomic Git tree commit.
6. The archive detail and map preview fetch that index only when a visitor opens or selects the matching record.
7. The thumbnail uses native lazy loading and asynchronous decoding. The full image is fetched only when a visitor taps the thumbnail.
8. Original photographs remain separately preserved by the photographer; they are not replaced by compressed derivatives.

## Data flow

```text
Phone camera
  -> browser WebP compression into a 1,280 px full image (55 KB target, 64 KB maximum) and a 360 px thumbnail (12 KB target, 16 KB maximum), with 80 KB combined hard limit
  -> one atomic Git commit containing the image and its per-location JSON index
  -> visitor opens matching archive record
  -> fetch that one JSON index
  -> browser loads the image lazily
```

## Directory contract

```text
assets/founder-photos/{object-id}/{photo-id}-full.webp and {photo-id}-thumb.webp
data/photo-index/by-object/{object-id}.json
schemas/founder-photo.schema.json
schemas/founder-photo-index.schema.json
photos/originals/                 # separately preserved originals; not public derivatives
```

## Free capacity assumptions

V1 is sized around the current 7,535-record photographic target and one primary founder photograph per archive object, stored as a thumbnail and a full-size WebP pair.

| Measure | Estimate |
|---|---:|
| Number of images | 7,535 |
| Combined target average | ~67 KB |
| Target image storage | ~493 MiB (~517 MB) |
| Combined hard maximum | 80 KB |
| Worst-case image storage | ~589 MiB (~618 MB) |

The current repository tree contains approximately 184 MiB of files outside `.github` (sum of tracked file sizes; this is a planning estimate, not the measured Pages artifact). At 7,535 images, the target combined image budget is approximately 493 MiB, producing an estimated total near 677 MiB. At the 80 KiB hard ceiling, the image budget is approximately 589 MiB, producing an estimated total near 773 MiB. These estimates exclude deployment overhead and any future site growth. Before bulk publication, measure the actual GitHub Pages artifact and preserve a substantial margin below the 1 GB published-site limit. Stop uploads if the measured site approaches the safety threshold.

V1 allows one primary founder photo per archive record. Additional views require a separate capacity design. The architecture must not silently expand beyond the free hosting budget.

## Performance rules

- Never load all founder-photo indexes on archive startup.
- Fetch only the selected record's index.
- Do not preload photo assets.
- Use `loading="lazy"` and `decoding="async"`.
- Keep the map and search catalogue independent from photo delivery.
- Keep photo index JSON small and validate its object ID against the selected record.
- Keep the legacy global manifest untouched for compatibility; it is no longer part of the archive's initial data request.

## Rollback

The pre-V1 production state is preserved on `baseline/pre-photo-archive-v1` (base commit `8f1afa6`). If a regression appears, revert merge commit `fb85f9a` or restore that baseline. No photographs were uploaded as part of this deployment.

## Completion gates

- Static tests pass.
- JSON index schema validates.
- No global photo-manifest request on archive startup.
- Per-record index loads only when its record is opened.
- One real Pixel 6 upload succeeds.
- Published site size is measured and remains below the safety budget.
- Production smoke tests pass after a reviewed merge.
