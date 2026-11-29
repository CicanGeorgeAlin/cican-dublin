# Physical Positioning Verification — Batch 004

**Date:** 29 November 2026  
**Scope:** Three additional records checked against official NIAH pages, Fingal heritage material and a published cultural-heritage assessment.

## Safety and status

- Production catalogue coordinates unchanged.
- Production map pins unchanged.
- No coordinates promoted to field-verified status.
- A building-footprint centroid is not treated as ground truth, particularly for bridges and roadside micro-features.

## 11335020 — Murray's Bridge, Balheary

**Finding: current archive point strongly corroborated; NIAH page coordinate is suspect.**

The 2012 Greater Dublin Drainage cultural-heritage assessment explicitly identifies NIAH 11335020 as Murrays Bridge, Balheary Road, and publishes NGR 316729, 249669. A provisional Irish Grid / EPSG:29903 transformation gives 53.484307, -6.242318, approximately 5.9 m from the current archive point (53.484294, -6.242232).

The NIAH individual page instead publishes 318381, 247123. Provisionally transformed, that is 53.461074, -6.218404 — almost exactly the current point for a different catalogue record, 11335016 (38–40 North Street, Swords). This is a strong clue of a coordinate-copy or record-association error, but the page's CRS metadata is not explicit.

**Action:** retain the current point provisionally; flag the NIAH page coordinate for source-owner clarification; field-check the bridge deck and both river spans before exact-location promotion.

Sources:
- [Greater Dublin Drainage Cultural Heritage Assessment (2012)](https://www.ringsendwwtpupgrade.ie/sites/default/files/docs/greater-drainage-dublin/alternative-sites-assessment-phase2/Appendix-6_Cultural-Heritage-Assessment.pdf)
- [NIAH 11335020 individual record](https://www.buildingsofireland.ie/buildings-search/building/11335020/murrays-bridge-balheary-co-dublin)

## 11358047 — Sutton milestone, Dublin Road, Burrow

**Finding: local-authority address-level evidence; exact stone position unresolved.**

Fingal's RPS 0550 describes a 19th-century cast-iron milestone in the boundary wall of 'Ominica' / 'Omnicia', No. 127 Dublin Road, Burrow, Sutton. The NIAH individual record describes the cast-iron milestone, granite surround and inscription 'P.O/Dublin/7/Howth/2'.

The NIAH page coordinate 324918, 239225 provisionally transforms to 53.388642, -6.123168, approximately 574.1 m from the current archive point. Neither source supplies a confirmed coordinate for the actual stone in the cited material.

**Action:** do not move the pin to the transformed NIAH coordinate or label the current point exact. Locate No. 127 and identify the actual stone in the boundary wall using authoritative address mapping, imagery and safe field GPS.

Sources:
- [Fingal Development Plan 2023–2029, Appendices / RPS 0550](https://www.fingal.ie/sites/default/files/2023-04/Fingal%20Development%20Plan%202023-2029%20%20-%20APPENDICES%20-%20Interim%20Publication.pdf)
- [NIAH 11358047 individual record](https://www.buildingsofireland.ie/buildings-search/building/11358047/dublin-road-burrow-co-by-howth-ed-sutton-dublin)

## 11343021 — Saint Finian's Roman Catholic Church, Swords

**Finding: identity and locality corroborated; position unresolved.**

Fingal planning material identifies St Finian's Church at River Valley Heights, Swords, as a Catholic church. Fingal's Cultural Heritage Risk Assessment also identifies NIAH 11343021 as Saint Finian's Roman Catholic Church. These sources support identity and locality, but no coordinate-bearing independent source was found in this batch.

The nearest matched building-footprint centroid is about 690 m from the current point. That is a review signal only; it does not identify the correct church footprint or entrance.

**Action:** keep the current point unchanged but unverified. Seek authoritative Fingal GIS or coordinate-bearing planning/site drawings and confirm the exact NIAH asset identity before proposing a correction.

Sources:
- [Fingal Mooretown Social Infrastructure Report](https://consult.fingal.ie/en/system/files/materials/34996/Mooretown_Social%20Infrastructure%20Report_Final.pdf)
- [Fingal Cultural Heritage Risk Assessment](https://www.fingal.ie/sites/default/files/2021-07/fingal-cultural-heritage-risk-assessment-report_1.pdf)

## Batch conclusion

Murray's Bridge has strong independent support for its current archive point and a specific reason to question the NIAH page coordinate. The Sutton milestone has an address-level local-authority description but still needs the actual stone located. Saint Finian's identity and locality are corroborated, but its coordinate remains unresolved.

**No production coordinates or map pins were changed.**
