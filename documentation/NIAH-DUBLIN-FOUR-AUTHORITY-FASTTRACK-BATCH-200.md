# CICAN Dublin — NIAH Four-Authority FastTrack Batch 200

**Date:** 2026-11-29
**Status:** 5 official NIAH registrations reconciled and added as PARTIALLY_VERIFIED archive records; no field verification claimed.

## Authority distribution

| Local authority | Added |
|---|---:|
| Dublin City Council | 5 |
| **Total** | **5** |

## Record handling

- All 5 registration numbers are exact eight-digit values from the official national NIAH CSV.
- Each candidate was absent from the pre-batch master catalogue, public NIAH collection and missing-registration queue was generated from the official four-authority census.
- Every imported row has an exact official registration, description, date range, rating, ITM coordinates, latitude/longitude and an official NIAH record link. Five blank CSV ORIGINAL_TYPE values are filled only with an explicitly derived Building archive classification supported by individual official NIAH pages or an official EIAR cross-reference; raw blanks are preserved and the derivation is separately sourced. Where the CSV NAME field is blank, the display title is transparently generated from the source address and original type; no proper name is invented.
- Exact normalized-address collisions with the existing catalogue are excluded. Distinct official NIAH registrations at a shared address remain separate records when their unique registration numbers differ.
- The 5 entries are marked PARTIALLY_VERIFIED because the individual pages, present condition, access and field positions have not all been independently checked.
- The source dataset uses CC BY 4.0. NIAH-linked images are not reused; image rights are assessed separately.
- The original ITM EPSG:2157 values and CSV latitude/longitude are preserved in coordinate provenance. Coordinates remain SOURCE_DERIVED, not founder GPS.
- Repeated NIAH names within registered complexes are kept as separate registrations and disambiguated by official structure type or registration number.

## Registration list

| NIAH number | Archive ID | Name | Authority | Rating |
|---|---|---|---|---|
| 50020128 | DUB-BLD-6850 | Dame Cafe / The Company Shop | Dublin City Council | Regional |
| 50020175 | DUB-BLD-6851 | Crown Alley Cocktail Club | Dublin City Council | Regional |
| 50020238 | DUB-BLD-6852 | The Wax Museum | Dublin City Council | Regional |
| 50060306 | DUB-BLD-6853 | Drummond House | Dublin City Council | Regional |
| 50080323 | DUB-BLD-6854 | Guinness Brewery | Dublin City Council | Regional |

## Post-batch counts

- Master catalogue: 7655
- Public NIAH collection: 7535
- Source registry: 7779
- Visual inventory: 7655
- Public registrations matched to the official CSV: expected 7535 (rechecked by the workflow after import).

## Scope and limitations

This batch uses the official Building Survey CSV decoded as Windows-1252 (verified against source bytes) for four-authority registration identity and source fields. It does not include RPS-only or SMR-only records. It does not claim that the official CSV's point centroids are exact building footprints. Access, present-day condition and image rights remain separate checks.

Official dataset and licence: https://data.gov.ie/dataset/national-inventory-of-architectural-heritage-niah-national-dataset
Official record links are stored individually in data/sources.json.
