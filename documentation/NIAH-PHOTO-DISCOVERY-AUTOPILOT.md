# CICAN NIAH Photo Discovery Autopilot

**Status:** Active research workflow; staged changes only  
**Started:** 29 November 2026  
**Repository:** `CicanGeorgeAlin/cican-dublin`  
**Branch:** `feature/niah-photo-discovery-autopilot-20261129`

## Purpose

Build the most complete, accurately matched photographic reference layer possible for the CICAN Dublin Archive. The founder can trigger the next research batch by saying **Continue**. Each batch should process as many records as can be researched and validated reliably, rather than stopping after one image.

## Trigger and continuity

When the founder says **Continue** in this project:

1. Read this protocol and the latest batch report / manifest state.
2. Resume from the first unprocessed or unresolved registration number. Do not repeat completed work except for explicit revalidation.
3. Prioritise records with no usable visual reference, then improve weak coverage (context-only, low-resolution, inaccessible or poorly matched images).
4. Research in parallel across NIAH / Buildings of Ireland, NIAH image galleries and datasets, NIAH National Thatch Census, local-authority heritage sources, Irish Architectural Archive, National Library of Ireland, Dublin City Archives, National Monuments Service records, Wikimedia Commons, Geograph and other credible institutional collections.
5. Search using the exact NIAH registration number, CICAN archive ID, current and historic names, address, street, architect, and known alternate spellings.
6. **Batch target: 50–100 NIAH registration numbers per Continue command**, with a stretch target above 100 when bulk source data makes it practical. This is a target, not a reason to lower verification quality. If a source endpoint is blocked, report the actual number completed and move to other accessible sources.
7. Continue through multiple records per batch while maintaining exact identity and rights checks. Report the batch range and exact number of records processed.

## Evidence and matching rules

- The NIAH registration number is the stable cross-reference for an NIAH building record. Preserve it exactly.
- Match every candidate image to the exact building/object using the original source page, caption, location, visible architectural features and other evidence.
- A search thumbnail, filename resemblance, nearby building or general street scene is not enough to establish an exact match.
- Classify each image as `OBJECT_PHOTOGRAPH`, `DETAIL_PHOTOGRAPH`, or `STREET_CONTEXT`. State uncertainty explicitly.
- Preserve the NIAH record identity and source-derived coordinates separately from CICAN field observations and founder GPS readings. Never overwrite one with the other.
- Never invent a photographer, date, licence, attribution, image URL, coordinate, historic name or object match.
- Distinguish current-condition photography from historical/archive imagery.

## Rights and image handling

- Public visibility, educational intent or non-commercial use does not by itself establish permission to republish an image.
- Catalogue candidate image URLs, source-page links, photographer/creator, caption/title, date, rights statement, licence URL, attribution and access status.
- Re-host an image only when an explicit open licence or written permission supports that specific reuse. Preserve required attribution and licence terms.
- Where rights are unclear or restricted, add a source/gallery link and mark the image `LINK_ONLY_RIGHTS_UNCONFIRMED`; do not copy the image bytes to CICAN hosting.
- Record inaccessible URLs as `ACCESS_BLOCKED` or `NOT_VERIFIED`, not as live images.
- Never use unrelated/generated imagery as a substitute for an exact reference photograph.

## Manifest fields

Each candidate should record, where known:

- `cican_record_id`
- `niah_registration_number`
- `object_name` and `historic_names`
- `image_id`
- `image_role`
- `image_url` (original direct image URL, if verified)
- `source_url` (original record/gallery page)
- `source_organisation`
- `photographer`
- `image_title` / `caption`
- `date_taken` / `date_published`
- `licence` / `licence_url` / `attribution`
- `reuse_status` (`PERMITTED`, `WRITTEN_PERMISSION_REQUIRED`, `LINK_ONLY_RIGHTS_UNCONFIRMED`, `UNKNOWN`)
- `access_status` (`LIVE_VERIFIED`, `ACCESS_BLOCKED`, `NOT_VERIFIED`)
- `match_confidence` and a concise evidence note
- `website_status` (`READY_TO_PUBLISH`, `LINK_ONLY`, `HOLD_FOR_REVIEW`)

## Batch completion and website updates

For each Continue batch:

1. Search and inspect 50–100 registration numbers per batch where source access permits; process more when bulk datasets allow.
2. Deduplicate against existing visual-assets and source registries.
3. Add fully evidenced, rights-cleared image references to the staging data only.
4. Add link-only leads for rights-restricted or unclear candidates, without re-hosting.
5. Keep unresolved records in the founder photography queue.
6. Run JSON/schema validation, source-ID integrity checks, duplicate checks, URL checks and archive preflight.
7. Update the batch report with counts: records searched, candidates found, exact matches, rights-cleared, link-only, blocked/unverified, duplicates avoided, and records still needing founder photography.
8. Commit changes to this feature branch and keep them in a draft PR for review. Do not merge or deploy to GitHub Pages without the founder's explicit approval and Pixel 6 acceptance.

## Batch efficiency

- Work in sizeable batches and group searches by area, authority, source collection or NIAH registration range.
- Prefer bulk catalogues, official CSV/API exports and image galleries over repetitive single-page searches.
- Use source-side pagination and documented rate limits; do not hammer sites or bypass access controls.
- A single source can support multiple nearby records only when the image-to-record relationship is individually verified.
- Keep a durable cursor / last-processed registration number so the next Continue resumes cleanly.
- If a source is blocked, switch to another legitimate source and record the limitation rather than retrying endlessly.

## Current baseline and known limitations

- The four-authority NIAH building inventory audit reports 7,535 unique Dublin County registrations across Dublin City, Fingal, South Dublin and Dún Laoghaire-Rathdown, all matched to the current archive catalogue.
- This is a building-record count, **not** a count of NIAH photographs.
- A complete, verified count of all NIAH photographs for Dublin has not yet been established.
- The 17 November 2026 visual-coverage report is a historical snapshot (452 visual records, 108 with one or more online image references, 133 image entries). Do not present those figures as current coverage of the full 7,535-record inventory.
- The National Thatch Census is a separate photographic lead dataset and must be audited and matched by registration number before import.

## Batch cursor and completed work

- **Batch 001:** NIAH gallery re-verification of registrations 50030164, 50030328 and 50030336. Seven image files inspected; all previously known or inaccessible. See `documentation/NIAH-PHOTO-DISCOVERY-BATCH-001.md`.
- **Batch 002:** Clontarf NIAH gallery discovery for registrations 50030149, 50030152, 50030163 and 50030274. Nineteen unique image files opened and visually inspected; all exact gallery matches; all remain link-only pending rights confirmation. See `documentation/NIAH-PHOTO-DISCOVERY-BATCH-002.md` and `research/niah-photo-discovery-batch-002.json`.
- **Batch 003:** Added 19 visually verified NIAH 800px preview references to four existing archive records (50030149, 50030152, 50030163, 50030274) through `data/niah-photo-additions.json`. The archive page, map preview, SEO page generator and both service workers now consume the compact overlay. Manifest size is about 29.2 KiB; no image binaries were copied. See `documentation/NIAH-PHOTO-DISCOVERY-BATCH-003.md`.
- **Next cursor:** Continue with unprocessed Dublin registration-number galleries beyond 50030274, while seeking bulk access to the official NIAH Buildings Open Data `IMAGE_LINK` / `WEBSITE_LINK` fields and the Thatch Census `Image_Link` field. Continue using the additive overlay rather than rewriting the 10.9 MB base visual inventory.

## First batch target

Start with records that have no image reference and are likely to have authoritative NIAH gallery images. Prioritise bulk harvesting of NIAH image links from the official NIAH Buildings Open Data Feature Service (including IMAGE_LINK and WEBSITE_LINK), then cross-check the National Thatch Census Image_Link field and institutional Dublin photographic collections. Target 50–100 registration numbers per Continue batch, and exceed that where safely possible. Produce a machine-readable candidate manifest plus a human-readable batch report. Do not bulk-download/re-host NIAH images until reuse permission is established.
