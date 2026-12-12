# Physical Positioning Verification — Batch 005

**Date:** 29 November 2026  
**Scope:** Two additional records reviewed using Fingal's historic bridge inventory and an NIAH individual record.

## Safety

- Production coordinates and map pins unchanged.
- No coordinates promoted to field-verified status.
- Unspecified coordinate reference systems remain explicitly provisional.
- Footprint-to-registration associations are checked against address and feature identity.

## 11327002 — Lispopple Bridge

**Finding: Fingal bridge identity and coordinate-bearing survey evidence; position conflict unresolved.**

Fingal County Council's *Historic Road Bridges, Volume 2* identifies Lispopple Bridge as Fingal Bridge ID 495 and NIAH 11327002, on Nurse's Road over the River Broadmeadow. It publishes grid coordinates 313877, 250431 and describes a two-arch stone road bridge. The report says the study included fieldwork and photographic survey, but the extracted coordinate CRS is not explicitly stated.

A provisional EPSG:29903 transformation gives 53.491774, -6.284983, approximately 313.1 m from the current archive point (53.488962, -6.285207).

**Action:** do not move the point. Confirm the report's grid CRS and compare the two arches, Nurse's Road and river geometry. Seek Fingal GIS clarification or field GPS.

Source:
- [Fingal Historic Road Bridges, Volume 2 — Lispopple Bridge, FHBS07](https://www.fingal.ie/sites/default/files/2019-04/Fingal%20Historic%20Bridges%20Volume%202.pdf)

## 11359022 — 14 Main Street, Howth

**Finding: NIAH page coordinate and footprint centroid align, but the footprint address does not match the NIAH asset.**

The NIAH individual record identifies 14 Main Street, Howth, as 11359022 and publishes coordinates 329203, 238954. The page describes a c.1905 terraced red-brick house with a shopfront, one of a pair with 11359023. A provisional EPSG:29903 transformation gives 53.385179, -6.058913, approximately 418.3 m from the current archive point.

The matched footprint centroid is almost identical to the transformed NIAH coordinate, but the footprint is labelled **14 Abbey Street, Howth** (Scissors Hair Studio), not 14 Main Street. The footprint-to-registration match may therefore be wrong.

**Action:** do not move the point to the footprint centroid. Verify the Main Street address, the pair with 11359023, and the coordinate CRS using Fingal planning records, larger-scale mapping and imagery.

Source:
- [NIAH 11359022 — 14 Main Street, Howth](https://www.buildingsofireland.ie/buildings-search/building/11359022/14-main-street-howth-howth-co-dublin)

## Batch conclusion

Lispopple Bridge has a useful local-authority survey coordinate, but a roughly 313 m discrepancy and unstated CRS prevent a safe correction. For 14 Main Street, the NIAH coordinate and footprint centroid agree, but the footprint address appears to identify a different street. Neither case justifies an automatic coordinate change.

**No production coordinates or map pins were changed.**
