# Physical Positioning Verification — Batch 007

**Date:** 29 November 2026  
**Scope:** Five additional bridge, gate, milestone and street-furniture records reviewed against Fingal planning/heritage evidence and official NIAH records.

## Safety

- Production catalogue coordinates and map pins unchanged.
- No coordinates promoted to founder field-verified status.
- NIAH page coordinates without explicit CRS metadata are transformed provisionally only.
- Bridges, gates, milestones and post boxes are assessed as their actual physical features, not as nearby building footprints.

## 11343016 — Mill Bridge, Bridge Street, Swords

**Finding: serious registration/address/coordinate conflict requiring resolution before any correction.**

Fingal's protected-structure schedule identifies RPS 0352 Mill Bridge at Bridge Street, Townparks, Swords, as a stone single-arched bridge over the River Ward. The NIAH individual record identifies 11343016 as Mill Bridge on Bridge Street and publishes 318099, 246435. Provisionally transformed using EPSG:29903, that is 53.454959, -6.222905, about 486 m from the current archive point.

However, Fingal's Swords Town Health Check technical appendix associates NIAH 11343016 with a Dublin Road road bridge over a river. The matched building footprint also has a Dublin Road address and almost exactly matches the transformed NIAH page coordinate. The available records therefore do not yet establish whether there are two different bridge references or a registration/address association error.

**Action:** do not move the production point. Reconcile NIAH 11343016, RPS 0352 and Fingal's technical appendix. Inspect the Bridge Street Ward River crossing and the separate Dublin Road crossing, then identify the registered bridge before proposing any correction.

Sources:
- [Fingal Swords Town Health Check Technical Appendix](https://www.fingal.ie/sites/default/files/2021-09/swords-town-health-check-technical-appendix-final-27.09.21.pdf)
- [Fingal protected-structure schedule — Mill Bridge, RPS 0352](https://consult.fingal.ie/en/system/files/materials/22444/Appendices.pdf)
- [NIAH 11343016 — Mill Bridge](https://www.buildingsofireland.ie/buildings-search/building/11343016/fingal)

## 11361031 — Diswellstown House entrance gates and piers

**Finding: current archive point strongly corroborated by the NIAH page coordinate.**

The NIAH record describes four carved granite gate piers and cast-iron gates. It publishes 307566, 236346; a provisional EPSG:29903 transformation gives 53.366599, -6.384832, approximately 1.9 m from the current archive point.

The asset is a demesne entrance, not the house building. The 290–295 m building-footprint mismatch is therefore not a valid positional error test.

**Action:** retain the current point provisionally; confirm the page CRS and field-check whether the reference should be the gate-pier line, threshold or entrance centre.

Source: [NIAH 11361031 — Diswellstown House gates](https://www.buildingsofireland.ie/buildings-search/building/11361031/diswellstown-house-luttrellstown-road-diswellstown-dublin)

## 11344038 — Dublin Road, Malahide milestone

**Finding: Fingal's coordinate-bearing 2019 report differs from the current point by about 65 m.**

Fingal's Broadmeadow Way EIAR appendix lists NIAH 11344038 as a Malahide milestone, RPS 386, and supplies ITM 722305, 746020. This transforms to 53.450043, -6.158661, about 64.8 m from the current point.

**Action:** do not move the pin yet. Identify the wall-mounted milestone and granite surround on Dublin Road using the Fingal coordinate, current imagery and field GPS. Confirm whether the report coordinate represents the stone itself or a nearby reference.

Source: [Fingal Broadmeadow Way EIAR — Constraints Report Appendix 1](https://consult.fingal.ie/ga/system/files/materials/12446/Broadmeadow%20Way-Vol%204A-EIAR%20Constraints%20Report%20Appendix%201%20%28May%202019%29.pdf)

## 11213003 — Ballynakelly water pump, Newcastle

**Finding: coordinate-bearing 2018 EIAR differs from the current point by about 87 m.**

The Newcastle cultural-heritage assessment identifies NIAH 11213003 as a Ballynakelly water pump and publishes ITM 700670, 728276. It describes a c.1860 cast-iron pump with fluted shaft, domed cap, acorn finial and lion's-head detail. The coordinate transforms to 53.295210, -6.489894, about 86.7 m from the current point.

**Action:** do not move automatically. Compare the published ITM coordinate with the actual roadside pump and its maker's mark using current imagery and field GPS.

Source: [Newcastle SHD EIAR, Chapter 14 — Cultural Heritage](https://www.pleanala.ie/publicaccess/EIAR-NIS/305343/Newcastle%20SHD/EIAR/EIAR/Ch%2014%20Cultural%20Heritage.pdf)

## 11344037 — Main Street, Malahide wall-mounted post box

**Finding: NIAH page coordinate differs from the current point by about 59 m.**

The NIAH page describes a c.1950 wall-mounted cast-iron post box and publishes 322735, 246094. A provisional EPSG:29903 transformation gives 53.450838, -6.153288, about 59.0 m from the current point.

A wall-mounted box is located on a particular facade, not at a building centroid.

**Action:** do not change the point. Identify the actual box and the wall it occupies on Main Street using imagery and field GPS; confirm the coordinate CRS before treating the difference as definitive.

Source: [NIAH 11344037 — Main Street, Malahide](https://www.buildingsofireland.ie/buildings-search/building/11344037/main-street-malahide-malahide-co-dublin)

## Batch conclusion

Mill Bridge has a serious registration/address/coordinate conflict that must be resolved before correction. Diswellstown's gate point is strongly corroborated, and its footprint mismatch is not applicable. Fingal's Malahide milestone coordinate differs by about 65 m, the Ballynakelly pump coordinate by about 87 m, and the Malahide wall-mounted post-box page coordinate by about 59 m. These remain review cases pending exact feature identification and field GPS.

**No production coordinates or map pins were changed.**
