# CICAN DUBLIN

**Created by CICAN GEORGE ALIN · Dublin, Ireland**

An evidence-first discovery, research, fieldwork and visual-preservation archive documenting Dublin's historic environment at every scale — from major landmarks to inscriptions, individual bricks, cobblestones, street furniture and other overlooked details.

## Live website

https://cicangeorgealin.github.io/cican-dublin/


## Live production checkpoint — 29 November 2026, 01:10 UTC

The official four-authority Dublin NIAH Building Survey register is now **100% reconciled**. The production archive contains **7,655 master objects**, **7,535 unique public NIAH registrations**, **7,779 source records** and **7,655 visual inventory records**. The official denominator is **7,535 unique registrations** across Dublin City Council (5,692), Fingal County Council (667), South Dublin County Council (790) and Dún Laoghaire–Rathdown County Council (386). All **7,535/7,535** official registration numbers are represented in the public NIAH catalogue; **zero** remain in the official registration review queue.

**Public-experience exception:** The Silver Penny premises at 12B Lower Abbey Street (NIAH 50010288; archive ID `DUB-BLD-6106`) are intentionally omitted from the interactive map and public archive experience at the founder’s request. The underlying NIAH source record and master-catalogue evidence are preserved; this is a display exclusion, not deletion of the historical source record.


The official national CSV contains 48,327 rows and is decoded as Windows-1252 following a byte-level encoding probe that produced zero replacement characters. Five records whose CSV `ORIGINAL_TYPE` values were blank received explicitly documented derived `Building` archive classifications, supported by individual official NIAH record pages or an official planning report. Their raw blank CSV values remain preserved; these derived classifications are not presented as copied source values. All 7,535 public NIAH records now also have complete WGS84 and ITM coordinate tuples reconciled from that official CSV; 69 legacy records with null map coordinates were restored. Every coordinate tuple is explicitly marked `SOURCE_DERIVED` and linked to `SRC-NIAH-NATIONAL-DATASET`, never misrepresented as field-verified.

This milestone confirms registration-number coverage, not that every description, appraisal, image right, access condition, coordinate precision or present-day feature has been independently field-verified. NIAH coordinates remain source-derived until founder field checks. Local-authority boundary assignment is a separate unfinished task: the 2026 polygon dataset still requires licence review and coordinate-precision checks. The live GPS code has been hardened against temporary timeouts; automated GPS and navigation tests are running separately from the required real-device test.

**Important:** Older dated checkpoints and batch notes below are historical records. They must not be used as current catalogue totals; use the live audit files linked in the repository for the latest counts.


## Stage 1: NIAH-registered Dublin catalogue

The live map and archive use `data/niah-registered-objects.json`, the curated public Stage 1 collection containing **7,535 unique eight-digit NIAH registration numbers** as of 29 November 2026. The master catalogue in `data/objects.json` contains **7,655 physical-object records** and remains the provenance and research record. All 7,535 public registration numbers match the official four-authority NIAH source. The four-authority registration target is complete; further work now focuses on non-NIAH heritage discovery, field verification, exact-position refinement, photography and spatial local-authority assignment.

Selection rules: only records whose `national_inventory_reference` field is exactly one eight-digit numeric NIAH reference are eligible. Repeated catalogue records carrying the same NIAH number are consolidated to one canonical record for the live Stage 1 collection. A canonical building/primary-object record is preferred over a separately catalogued detail when both share the same parent registration. The excluded records remain in the master catalogue; they have not been deleted.

## Latest publication checkpoint — Batch 200 (29 November 2026)

Batch 200 completed the four-authority NIAH register reconciliation. The final five records had blank source CSV `ORIGINAL_TYPE` fields. They were imported with transparent, separately sourced archive classifications rather than invented source values: four classifications are supported by individual Buildings of Ireland NIAH record pages, and the Guinness Brewery record is supported by an official An Bord Pleanála EIAR cross-reference. The raw CSV blanks are retained in `original_type_raw`, with classification provenance and notes on each record. The final audit reports 7,535 unique official registrations, 7,535 unique public registrations, and zero missing official registrations. See `audit/niah-dublin-coverage-audit.json`, `audit/niah-batch-200-imported.json` and `audit/niah-original-type-overrides.json`.


## Locked map baseline

The current map-marker implementation is preserved as **MAP MARKER SYSTEM V1 BASELINE** on the [baseline/v1-map-marker-system branch](https://github.com/CicanGeorgeAlin/cican-dublin/tree/baseline/v1-map-marker-system). Recovery commit: `afc74b4a0814a856efe5f6f97a4ad3bfebbcc0bb`. Future map improvements must preserve this reference point.

## Mission

Discover historically meaningful physical details across Dublin City and County Dublin, including overlooked street objects, architectural fragments, industrial and transport remnants, archaeological traces, inscriptions and other heritage hidden in plain sight. Investigate and verify each historical claim, identify a defensible location, and prepare fieldwork so the founder can visit and photograph the real feature.

A missing online photograph is a fieldwork opportunity, not a reason to abandon a well-supported discovery. Preserve each original photograph, create faithful A4 line art from it, and develop separate themed colouring-book publications.

## Production workflow

DISCOVER → INVESTIGATE → VERIFY → LOCATE → PLAN FIELDWORK → SEARCH FOR REFERENCE IMAGES → FOUNDER PHOTOGRAPHS → PRESERVE ORIGINAL → CREATE A4 LINE ART → QUALITY CONTROL → PUBLISH ON CICAN DUBLIN → COLOURING-BOOK PUBLICATION.

Research and catalogue expansion run alongside visual research. Third-party reference images, founder originals, contextual images and rights-pending leads remain distinct. The visual inventory records photography and illustration work still to be completed.

## Integrity rules

- Every discovery receives one unique archive ID.
- Historical claims must be supported by traceable sources.
- Verified records, partial verifications and research leads remain distinct.
- A missing photograph never blocks a well-supported discovery from being catalogued.
- Exact-object photographs, contextual photographs, founder originals and rights-pending leads must be labelled separately.
- Never invent coordinates, object details, images, citations or publication URLs.
- Photography is marked complete only after founder confirmation.
- Preserve original photographs separately from derivative artwork.
- Check for duplicates before creating records.
- Respect access, safety, copyright and photography restrictions.
- Postal districts and settlement names are operational research zones, not proof of local-authority assignment or exhaustive survey coverage.

## Repository structure

- `data/objects.json` — master physical-object catalogue.
- `data/districts.json` — postal-district fieldwork zones.
- `data/coverage-zones.json` — Dublin local authorities and geographic coverage plan.
- `data/coverage-audit.json` — dated coverage counts and explicit administrative-assignment limitations.
- `data/categories.json` and `data/taxonomy.json` — discovery categories and feature types.
- `data/sources.json` — registered source catalogue.
- `data/visual-assets.json` — per-record photography plans, image provenance and line-art status.
- `data/research.json` — public, evidence-graded research notes and unresolved archival leads.
- `data/investigation.json` — claim-level evidence grades and ordered investigation backlog.
- `schemas/` — JSON Schema contracts for archive data.
- `documentation/` — project standards, research batches and data architecture.
- `routes/` — proposed and completed fieldwork plans.
- `research/` — source-based investigations.
- `photos/originals/` — founder's original photographs.
- `line-art/` — approved illustrations.
- `books/` — publication source files and metadata.

## Website

CICAN DUBLIN is a black, map-first discovery and fieldwork application with a searchable catalogue and evidence-led research feed. Its core functions include:

- Search across record names, IDs, addresses, categories, historical descriptions, periods, significance, references, research notes and photography briefs.
- Category and district filters, plus name or district sorting.
- Record details with location, historical context, access notes, source links and photography checklist.
- A live catalogue overview showing record and verification totals and the photography queue.
- A **New research & discoveries** feed with source links, supported findings and unresolved questions.
- Research leads kept separate from physical catalogue records and map pins until identity, evidence and location checks pass.

The website distinguishes historical research from physical catalogue records and founder field photography. It never presents stock or generated images as founder-captured originals.

## Geographic and coordinate accuracy

The master catalogue contains **7,655 records**; the public NIAH collection contains **7,535 official registrations**, all with complete source-derived WGS84 and ITM coordinates from the official national dataset. A reconciliation restored 69 legacy records that previously had null latitude/longitude; all 7,535 now pass the map-coordinate bounds test, carry `coordinate_status: SOURCE_DERIVED`, and reach the map GeoJSON builder. These coordinates are not founder-recorded GPS fixes and do not necessarily identify the exact position of a small architectural detail: some locate a host building or wider site. Field verification remains outstanding unless explicitly recorded.

The four-authority NIAH registration catalogue is complete, but records have **not yet been spatially assigned to local-authority boundaries**. The geographic coverage audit therefore correctly reports zero verified administrative assignments. Postal districts and settlement names are operational research zones, not proof of local-authority assignment. The 2026 local-authority polygons require licence review and coordinate-precision checks before point-in-polygon attribution. See `data/coverage-audit.json` for current limitations and next actions.


## Investigation control system

The Clontarf Sheds investigation follows the [Investigation Control System](documentation/INVESTIGATION-CONTROL-SYSTEM.md). Evidence grades A–E describe how directly each claim has been checked; they are not popularity or confidence scores. The claim register, research chronology, correction log and prioritised next actions are maintained in `data/investigation.json`.

## Social sharing

The homepage and archive page use a 1200 × 630 CICAN feature image for Open Graph and large-card social previews. GitHub Actions renders the PNG from the repository's SVG source during deployment.

## Quality and deployment

GitHub Actions runs JavaScript syntax checks, generates crawlable place pages and the sitemap, validates catalogue integrity, visual inventory, source references, links and supporting data, then deploys the static website to GitHub Pages. A successful workflow is evidence of build and automated validation success; live browser, physical-device GPS and field-access checks are reported separately and must not be assumed from a green workflow alone.

- [Production website](https://cicangeorgealin.github.io/cican-dublin/)
- [GitHub repository](https://github.com/CicanGeorgeAlin/cican-dublin)
- [Deployment workflow](https://github.com/CicanGeorgeAlin/cican-dublin/actions/workflows/pages.yml)
- [Archive quality workflow](https://github.com/CicanGeorgeAlin/cican-dublin/actions/workflows/quality.yml)

## Founder

**CICAN GEORGE ALIN**  
Dublin, Ireland


## Historical research checkpoint — Batch 057 (21 November 2026)

Batch 057 adds five individually consulted official Dublin City NIAH records: 50010616 (77 Parnell Street; DUB-BLD-0311), 50100219 (National Library of Ireland, Kildare Street; DUB-BLD-0312), 50110133 (2 Lennox Place; DUB-BLD-0313), 50110205 (1 Harrington Street; DUB-BLD-0314), and 50010446 (The Goodwill Thrift Shop, 142 Capel Street; DUB-BLD-0315). Five master objects, five public NIAH core records, five official sources and five visual photography plans were added. New totals: 610 master objects, 490 public NIAH records, 728 sources and 610 visual records. All five are SOURCE_VERIFIED_CORE; the workflow's official national CSV audit must confirm exact REG_NO matches. Coordinates remain unset pending separate national-row/ITM reconciliation and positional-accuracy assessment. No map pins or NIAH photographs were added. The full existing master and public NIAH catalogues were checked for registration collisions; the master was checked for archive-ID, normalized name and normalized address collisions; source IDs were checked. No collisions were found. See [Batch 057](documentation/CICAN-HYBRID-NIAH-DISCOVERY-BATCH-057.md). The completed national CSV audit matched all 490/490 archive registrations against 48,327 official source rows. The four-authority Dublin denominator is 7,535 unique registrations (Dublin City 5,692; Fingal 667; South Dublin 790; Dún Laoghaire-Rathdown 386), with zero unassigned authority rows and zero official duplicate registrations. The 7,045 remaining registrations are a combined four-authority review queue, not Dublin City-only. The archive quality gate, coverage audit and GitHub Pages deployment all succeeded; 490 crawlable pages and a 493-URL sitemap were generated. See workflow runs 44862701796 (quality), 44862701807 (deployment) and 44862701626 (Pages build). This confirms registration matching, not field verification or precise coordinate accuracy.


## Historical publication checkpoint — Research Batches 087–089 (24 November 2026)

The public NIAH collection has been expanded by 14 individually consulted Dublin City NIAH records from research Batches 087–089. One candidate, 50010240, remains on HOLD because its individual record page was not independently opened. The publication workflow checked the complete master catalogue, public NIAH register, source registry and visual inventory before adding records. Official CSV WGS84 positions are labelled SOURCE_DERIVED with unspecified positional accuracy; they are not founder GPS. All 14 new visual records await founder photography and A4 line art. None is FIELD_VERIFIED. See the publication report at documentation/CICAN-HYBRID-NIAH-PUBLICATION-BATCHES-087-089.md and machine-readable audit at audit/niah-batches-087-089-publication.json. Current counts: 629 master objects, 509 public NIAH records, 749 sources and 629 visual records.
