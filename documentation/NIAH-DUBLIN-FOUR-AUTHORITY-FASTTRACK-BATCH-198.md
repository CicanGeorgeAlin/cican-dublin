# CICAN Dublin — NIAH Four-Authority FastTrack Batch 198

**Date:** 2026-11-29
**Status:** 22 official NIAH registrations reconciled and added as PARTIALLY_VERIFIED archive records; no field verification claimed.

## Authority distribution

| Local authority | Added |
|---|---:|
| Dublin City Council | 10 |
| Dún Laoghaire-Rathdown County Council | 12 |
| **Total** | **22** |

## Record handling

- All 22 registration numbers are exact eight-digit values from the official national NIAH CSV.
- Each candidate was absent from the pre-batch master catalogue, public NIAH collection and missing-registration queue was generated from the official four-authority census.
- Every imported row has an exact official registration, description, date range, rating, ITM coordinates, latitude/longitude and an official NIAH record link. Where the CSV NAME field is blank, the display title is transparently generated from the source address and original type; no proper name is invented.
- Exact normalized-address collisions with the existing catalogue are excluded, and candidate addresses are unique within this batch.
- The 22 entries are marked PARTIALLY_VERIFIED because the individual pages, present condition, access and field positions have not all been independently checked.
- The source dataset uses CC BY 4.0. NIAH-linked images are not reused; image rights are assessed separately.
- The original ITM EPSG:2157 values and CSV latitude/longitude are preserved in coordinate provenance. Coordinates remain SOURCE_DERIVED, not founder GPS.
- Repeated NIAH names within registered complexes are kept as separate registrations and disambiguated by official structure type or registration number.

## Registration list

| NIAH number | Archive ID | Name | Authority | Rating |
|---|---|---|---|---|
| 50080074 | DUB-BLD-6806 | Irish Museum of Modern Art | Dublin City Council | Regional |
| 60230027 | DUB-BLD-6807 | Torquay Road — post box (NIAH 60230027) | Dún Laoghaire-Rathdown County Council | Regional |
| 50080394 | DUB-BLD-6808 | Church of Mary Immaculate | Dublin City Council | Regional |
| 60230052 | DUB-BLD-6809 | Primrose Cottage | Dún Laoghaire-Rathdown County Council | Regional |
| 50100312 | DUB-MON-0097 | O'Donovan Rossa Memorial | Dublin City Council | Regional |
| 60230113 | DUB-BLD-6810 | Deans Grange Cemetery | Dún Laoghaire-Rathdown County Council | Regional |
| 50930307 | DUB-BLD-6811 | Catholic University School — house | Dublin City Council | Regional |
| 60260067 | DUB-BLD-6812 | Woodford | Dún Laoghaire-Rathdown County Council | Regional |
| 50930313 | DUB-BLD-6813 | Department of Transport, Tourism and Sport — house (NIAH 50930313) | Dublin City Council | Regional |
| 60260125 | DUB-BLD-6814 | Beechlands | Dún Laoghaire-Rathdown County Council | Regional |
| 50930314 | DUB-BLD-6815 | Department of Transport, Tourism and Sport — house (NIAH 50930314) | Dublin City Council | Regional |
| 60260146 | DUB-BLD-6816 | Shanganagh Castle | Dún Laoghaire-Rathdown County Council | Regional |
| 50930315 | DUB-BLD-6817 | Department of Transport, Tourism and Sport — house (NIAH 50930315) | Dublin City Council | Regional |
| 60260162 | DUB-BLD-6818 | Woodbrook | Dún Laoghaire-Rathdown County Council | Regional |
| 50930318 | DUB-BLD-6819 | Catholic University School — church/chapel | Dublin City Council | Regional |
| 60260170 | DUB-BLD-6820 | Askefield House | Dún Laoghaire-Rathdown County Council | Regional |
| 50930319 | DUB-BLD-6821 | Leeson Lane — nurses' home (NIAH 50930319) | Dublin City Council | Regional |
| 60260182 | DUB-BLD-6822 | Tullow Church (Tullow) | Dún Laoghaire-Rathdown County Council | Regional |
| 50930340 | DUB-BLD-6823 | Sandwith Street Upper — garage (NIAH 50930340) | Dublin City Council | Regional |
| 60260204 | DUB-BLD-6824 | Verona | Dún Laoghaire-Rathdown County Council | Regional |
| 60260217 | DUB-LND-0168 | Glendruid | Dún Laoghaire-Rathdown County Council | Regional |
| 60260257 | DUB-BLD-6825 | Kylemore | Dún Laoghaire-Rathdown County Council | Regional |

## Post-batch counts

- Master catalogue: 7622
- Public NIAH collection: 7502
- Source registry: 7741
- Visual inventory: 7622
- Public registrations matched to the official CSV: expected 7502 (rechecked by the workflow after import).

## Scope and limitations

This batch uses the official Building Survey CSV decoded as Windows-1252 (verified against source bytes) for four-authority registration identity and source fields. It does not include RPS-only or SMR-only records. It does not claim that the official CSV's point centroids are exact building footprints. Access, present-day condition and image rights remain separate checks.

Official dataset and licence: https://data.gov.ie/dataset/national-inventory-of-architectural-heritage-niah-national-dataset
Official record links are stored individually in data/sources.json.
