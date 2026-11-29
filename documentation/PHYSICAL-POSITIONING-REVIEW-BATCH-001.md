# Physical Positioning — Independent Review Batch 001

**Date:** 29 November 2026  
**Scope:** Four high-priority outside-footprint records checked against independent archaeological and local-authority evidence.  
**Production impact:** None. No public coordinates or pins were changed.

## Why this batch matters

The footprint audit is a screening tool, not a source of truth. This batch demonstrates conflicts in both directions: some current archive points are independently supported even though the matched footprint is elsewhere; another current point is displaced from both a local-authority heritage audit and its matched footprint. An outside-polygon result must never trigger an automatic coordinate replacement.

## Findings

| NIAH registration | Current point evidence | Conflicting footprint / page evidence | Decision |
|---|---|---|---|
| 11304008 — Catholic Church of the Assumption, Balscaddan | Fingal Historic Graveyards Project FHG 14 gives X 317099 / Y 264607. Its CRS is not stated; a provisional Irish Grid transformation is about 24 m from the current point. | NIAH page and footprint centroid are about 9.5 km away. | Retain current point provisionally; confirm local survey CRS and inspect feature identity. |
| 11324016 — Chapel Green Windmill / Millbank | 2023 archaeological monitoring report explicitly identifies NIAH 11324016 and gives ITM E 725687 / N 754052, about 1 m from the current point. | NIAH page and footprint centroid are about 4.1 km away. | Retain current point provisionally; investigate NIAH page and footprint conflict. |
| 11324023 — Rush Martello Tower | Fingal Way Constraints Study gives the Rush Martello Tower site DU008-015 at ITM E 727556 / N 754062, about 1.2 m from the current point. Fingal's risk assessment explicitly flags NIAH 11324023 as wrongly located in the NIAH point dataset. | NIAH page and matched footprint are about 1.86 km away. | Retain current point provisionally; escalate NIAH registration/footprint association for source review. |
| 11336009 — Seafield House demesne walls/gates/railings | Fingal's Donabate–Portrane Heritage Audit lists NIAH 11336009 at X 315587 / Y 245904. CRS is not stated; provisional Irish Grid transformation is about 5.7 km from the current point. | Footprint centroid is about 16 m from the provisional transformed local-authority coordinate. | High-priority candidate discrepancy; do not change until the audit CRS and exact feature identity are confirmed. |

## Source references

1. [Fingal Historic Graveyards Project, Volume 2](https://www.fingal.ie/sites/default/files/2019-03/Fingal%20Historic%20Graveyards%20Project%20Volume%202.pdf) — FHG 14 identifies St Mary's, Balscadden, and NIAH 11304008.
2. [Excavations.ie 2023:821 — Millbank, Rush](https://excavations.ie/report/2023/Dublin/0035129/) — explicitly identifies NIAH 11324016 and publishes ITM coordinates.
3. [Fingal Way Constraints Study](https://www.fingal.ie/sites/default/files/2021-04/fcw-constraints-study.pdf) — lists the North No. 8 Rush Martello Tower site at ITM E 727556 / N 754062.
4. [Fingal Cultural Heritage Risk Assessment](https://www.fingal.ie/sites/default/files/2021-07/fingal-cultural-heritage-risk-assessment-report_1.pdf) — explicitly notes that NIAH 11324023 Rush Martello Tower is at a wrong location in the NIAH point dataset.
5. [Donabate–Portrane Heritage Audit Report](https://www.fingal.ie/sites/default/files/2023-03/Donabate%20Portrane%20Heritage%20Audit%20Report%20FINAL%2019.09.2022.pdf) — Appendix 2 lists NIAH 11336009 at coordinates 315587 / 245904.

## Coordinate handling rules

- The Fingal Historic Graveyards Project and Donabate–Portrane Heritage Audit coordinate tables do not state a CRS in the cited entries. EPSG:29903 transformations are provisional comparisons only, not verified source CRS declarations.
- ITM coordinates explicitly labelled ITM in the archaeological and Fingal Way reports are treated as EPSG:2157.
- NIAH individual-page coordinate pairs and the NIAH footprint polygons are preserved as conflicting evidence; neither automatically overrides the current archive point.
- No coordinate in this batch is marked field-verified. Founder GPS, direct photography and exact feature identification remain outstanding.
- All proposed corrections require a documented review and a separate approved commit.