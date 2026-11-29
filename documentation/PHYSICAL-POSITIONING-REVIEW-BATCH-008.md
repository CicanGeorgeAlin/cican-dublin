# Physical Positioning Verification — Batch 008

**Date:** 29 November 2026  
**Scope:** Five further holy-well, harbour, post-box, former post-office and folly records reviewed using Fingal technical assessments and official NIAH records.

## Safety

- Production coordinates and map pins unchanged.
- No coordinates promoted to founder field-verified status.
- NIAH page coordinates without explicit CRS metadata are transformed provisionally only.
- Compound assets such as Howth Harbour and pairs of wells require an explicit reference-point definition before exact-location claims.

## 11360003 — Saint Catherine's Holy Wells, Leixlip

**Finding: NIAH-derived coordinate differs from the current point by about 53 m; the asset contains two wells.**

The NIAH record describes two pre-1700 holy wells comprising rubble-stone arched openings with collapsed headstones. It publishes 301688, 236200; provisional EPSG:29903 transformation gives 53.366450, -6.473145, about 53.2 m from the current point.

A Wikidata entry reproduces essentially the same WGS84 location and cites the NIAH database as its source, so it is not an independent field fix. The key issue is whether the archive point should represent the pair midpoint or one specific arched opening.

**Action:** retain the current point provisionally. Inspect both openings and their headstones on imagery and historic mapping; field-record each surviving feature separately if appropriate.

Sources:
- [NIAH 11360003 — Saint Catherine's Holy Wells](https://www.buildingsofireland.ie/buildings-search/building/11360003/saint-catherines-holy-wells-st-catherines-park-leixlip-dublin)
- [Wikidata Q33123171 — NIAH-derived location](https://www.wikidata.org/wiki/Q33123171)

## 11359041 — Howth Harbour, East and West Piers

**Finding: NIAH page and an underwater archaeological assessment align, but their coordinate is about 300 m from the current point.**

The Howth Harbour Fishery Centre assessment lists NIAH 11359041 at ITM 728763E, 739669N. The coordinate transforms to 53.391462, -6.064087, about 299.9 m from the current archive point. The NIAH page coordinate, provisionally interpreted as Irish Grid, transforms to almost the same location.

The assessment links the registration to both RPS 595a East Pier and RPS 595b West Pier. This is a harbour complex, not one small object, and the coordinate may not represent the desired visitor or map reference.

**Action:** do not move the point automatically. Decide whether the archive anchor is the harbour entrance, East Pier, West Pier, pier midpoint or visitor access; then field-verify that chosen point.

Sources:
- [Howth Harbour Fishery Centre — Underwater Archaeological Impact Assessment](https://www.pleanala.ie/publicaccess/EIAR-NIS/314487/314487%20-%20eiar%20underwater%20archaeological%20impact%20assessment.pdf)
- [NIAH 11359041 — Howth Harbour](https://www.buildingsofireland.ie/buildings-search/building/11359041/howth-harbour-fingal)

## 11324007 — Whitestown Road, Rush Edward VII post box

**Finding: Fingal's ITM inventory coordinate differs from the current point by about 48 m.**

Fingal's January 2020 Fingal Way Constraints Study lists NIAH 11324007 as a post box in Rush at ITM 725922, 754208 and marks it visible above ground. This transforms to 53.522734, -6.100955, about 47.6 m from the current point.

**Action:** do not use a building centroid. Locate the wall-mounted box along Whitestown Road using the Fingal ITM point and current imagery; field-check the actual wall and mounting position.

Source: [Fingal Way Constraints Study, January 2020](https://www.fingal.ie/sites/default/files/2021-04/fcw-constraints-study.pdf)

## 11323009 — Lusk former post office, Post Office Road

**Finding: Fingal's 2020 ITM coordinate differs from the current point by about 51 m.**

The Fingal-commissioned Barrack Lane heritage assessment identifies NIAH 11323009 as a detached three-bay two-storey former post office c.1860 with a rendered shopfront. It publishes ITM easting 721431.2217 and northing 754634.2959, transforming to 53.527619, -6.168477, about 50.7 m from the current point.

Because this is a building, footprint comparison is relevant, but it does not yet identify the precise facade or entrance reference.

**Action:** retain the point provisionally. Compare the former post-office facade and shopfront against the Fingal coordinate, matched footprint and current imagery; field-verify whether the archive point should mark the building, entrance or shopfront.

Source: [Fingal Barrack Lane, Lusk — Heritage Impact Assessment, January 2020](https://consult.fingal.ie/en/system/files/materials/14943/10%20-%20AACH%20-%20Impact%20Assessment%20and%20Testing.pdf)

## 11362033 — Farmleigh folly / Lord Iveagh's clock tower

**Finding: NIAH page coordinate differs from the current point by about 65 m.**

The NIAH record describes a square-plan Italianate water and clock tower at Farmleigh, c.1880, with limestone walls, tapered profile, machicolations and copper roof. It publishes 308999, 235978; provisional EPSG:29903 transformation gives 53.363001, -6.363441, about 65.0 m from the current point.

**Action:** do not change the pin yet. Identify the actual clock tower using its distinctive description, current aerial imagery and Farmleigh site mapping; confirm the CRS and field-verify the tower base.

Source: [NIAH 11362033 — Farmleigh clock tower](https://www.buildingsofireland.ie/buildings-search/building/11362033/lord-iveaghs-clocktower-castleknock-without-phoenix-park-fingal)

## Batch conclusion

The Saint Catherine's wells have an NIAH-derived location about 53 m from the current point, but the two openings require a defined reference point. Howth Harbour's NIAH page and an underwater archaeological assessment align at a coordinate about 300 m away, but the East/West Pier complex requires an anchor definition. Fingal's ITM point for the Whitestown Road post box differs by about 48 m; the Lusk former post-office coordinate differs by about 51 m; and the Farmleigh clock tower NIAH coordinate differs by about 65 m.

**No production coordinates or map pins were changed.**
