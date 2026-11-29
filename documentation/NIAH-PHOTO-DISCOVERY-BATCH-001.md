# NIAH Photo Discovery — Batch 001

**Date:** 29 November 2026  
**Autopilot branch:** `feature/niah-photo-discovery-autopilot-20261129`  
**Scope:** NIAH gallery verification and first Thatch Census source audit attempt  
**Status:** Research-only; no images re-hosted and no production changes

## Results

| Measure | Result |
|---|---:|
| NIAH registration numbers actively checked | 3 |
| NIAH record pages opened successfully | 2 |
| NIAH gallery images opened and visually inspected | 7 image opens (4 for 50030164, 3 unique for 50030328; repeated carousel links excluded from unique count) |
| Unique NIAH image files verified in this batch | 7 |
| New image references added to archive | 0 |
| New rights-cleared image files staged | 0 |
| Existing archive references confirmed as prior discoveries | 2 registration groups |
| Exact-image mismatches found | 0 |
| Records with image needs still outstanding | 3 checked records remain subject to current-coverage review |

## Verified image gallery: NIAH 50030164

**NIAH record:** Vernon Lodge, 41A Castle Avenue, Clontarf, Dublin 3  
**Record page:** https://www.buildingsofireland.ie/buildings-search/building/50030164/vernon-lodge-41a-castle-avenue-clontarf-dublin-3-co-dublin

The NIAH page explicitly displays registration number 50030164 and a gallery. Four image files were opened and visually inspected:

- `50030164_1.jpg` — front elevation of the limestone entrance structure.
- `50030164_3.jpg` — side/street context showing the wall and approach.
- `50030164_4.jpg` — close-up of the heraldic crest and motto.
- `50030164_5.jpg` — door detail and Vernon Lodge sign.

Direct image URLs:
- https://www.buildingsofireland.ie/building-images/niah/images/survey_specific/800/50030164_1.jpg
- https://www.buildingsofireland.ie/building-images/niah/images/survey_specific/800/50030164_3.jpg
- https://www.buildingsofireland.ie/building-images/niah/images/survey_specific/800/50030164_4.jpg
- https://www.buildingsofireland.ie/building-images/niah/images/survey_specific/800/50030164_5.jpg

**Match assessment:** Exact NIAH gallery / exact object match. Roles: one primary object photograph, one street/context photograph, and two detail photographs. These files were already documented in the previous visual-discovery research (Batch 093), so they are not counted as new archive coverage and were not duplicated.

## Verified image gallery: NIAH 50030328

**NIAH record:** 40–82 Kincora Road, Clontarf, Dublin 3  
**Record page:** https://www.buildingsofireland.ie/buildings-search/building/50030328/40-82-kincora-road-clontarf-dublin-3-dublin

The NIAH page explicitly displays registration number 50030328. Three unique gallery files were opened and visually inspected:

- `50030328_1.jpg` — street-context view of the semi-detached housing group.
- `50030328_3.jpg` — front elevation of one section of the group.
- `50030328_6.jpg` — closer view of a pair of houses and their façade details.

Direct image URLs:
- https://www.buildingsofireland.ie/building-images/niah/images/survey_specific/800/50030328_1.jpg
- https://www.buildingsofireland.ie/building-images/niah/images/survey_specific/800/50030328_3.jpg
- https://www.buildingsofireland.ie/building-images/niah/images/survey_specific/800/50030328_6.jpg

**Match assessment:** Exact NIAH gallery / exact group match. Roles: one street-context image and two object/group photographs. These same files were already recorded in the previous visual-discovery documentation (Batch 153), so no duplicate visual references were added.

## Third registration checked: NIAH 50030336

**NIAH record:** 25 The Stiles Road, Clontarf, Dublin 3  
**Record page:** https://www.buildingsofireland.ie/buildings-search/building/50030336/25-the-stiles-road-clontarf-dublin-3-co-dublin

Search result confirms the exact record title and registration number, and the NIAH description identifies a detached International Modern house designed by Vincent O'Hanlon. The record page returned HTTP 403 to the page-open attempt in this research environment. No image was visually inspected in this batch; do not treat a gallery as verified from the search snippet alone.

## NIAH National Thatch Census — source audit

The official ArcGIS layer metadata confirms:

- Dataset: NIAH National Thatch Census, layer 0.
- Unique structure reference field: `Reg_no`.
- Image URL field: `Image_Link`.
- County, building type and ITM coordinates are also supplied.
- Survey period: November 2022 to May 2023.
- NIAH staff/contractors visited sites and photographed buildings externally.
- Dataset copyright is licensed for reuse under Creative Commons Attribution 4.0.

Official layer:
https://services-eu1.arcgis.com/HyjXgkV6KGMSF3jt/ArcGIS/rest/services/NIAH_National_Thatch_Census/FeatureServer/0

Official metadata and source:
https://data.gov.ie/en_GB/dataset/national-inventory-of-architectural-heritage-niah-national-thatch-census

**Query limitation:** The ArcGIS layer query endpoint was not retrievable through the available research browser during this batch. The Dublin-only feature list, non-empty `Image_Link` count and individual image URL reachability therefore remain unmeasured. No guessed count or image link has been added. Continue with the CSV download / FeatureServer query through an accessible client in the next batch.

## Rights and publication decision

The NIAH Terms and Conditions state that website content is copyright of the Department of Housing, Local Government and Heritage; educational or private use is permitted with NIAH credit, while commercial use requires prior written agreement. The terms page does not grant blanket permission for every form of third-party re-hosting or derivative use.

Accordingly, this batch records the original NIAH image URLs and exact matches but does not copy image files into CICAN hosting. The Thatch Census dataset itself is CC BY 4.0, but each linked image should still be checked for the dataset's stated scope and attribution before publication.

## Next batch cursor

1. Obtain the Thatch Census CSV / ArcGIS query results and filter `County = Dublin`.
2. Count Dublin features, non-empty `Image_Link` values and unique `Reg_no` values.
3. Match registration numbers to CICAN's 7,535-record four-authority NIAH inventory.
4. Verify each linked image URL and record a licence/attribution statement.
5. Search additional NIAH registration-number galleries beyond the already documented Clontarf IDs.
6. Reconcile each candidate against the current visual-assets catalogue before adding it.

**Batch outcome:** The first gallery verification pass confirms that registration-number-based NIAH galleries expose exact, separately addressable image files. This batch improved verification/provenance, but did not increase the archive's published photo count because all seven successfully inspected image files were already known and registered in earlier research.
