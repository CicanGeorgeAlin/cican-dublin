# Physical Positioning Review — Batch 014

**Date:** 2026-11-29  
**Scope:** Five further near-boundary records reviewed against official NIAH and local-authority sources.  
**Safety:** No production coordinates or map pins changed. No point promoted to field-verified.

## Results

| Registration | Asset | Evidence and decision |
|---|---|---|
| 11201146 | Sarsfield's Monument, Lucan House Demesne | NIAH page coordinate transformation is about 1.6 m from the current point, and the matched footprint is explicitly named Sarsfield Monument. The catalogue title currently says “Lucan House”, which is incorrect or ambiguous. Correct the title only through a controlled metadata review; do not move the point. |
| 11305017 | Balbriggan Harbour lighthouse | NIAH describes the 1761 lighthouse and a named footprint matches it. The current point and provisional NIAH page transformation are each about 22 m from the footprint centroid. Define tower base vs entrance vs whole structure before changing anything. |
| 11336001 | The Square, Donabate water pump | NIAH page coordinate transformation and Fingal's explicit ITM coordinate differ by about 25.6 m. The Fingal ITM candidate is about 4.8 m from the current point; the NIAH page transformation is about 21.2 m away. Field-check the actual pump base and inspect authoritative coordinate metadata. |
| 11344029 | 2 Church Road, Malahide | Fingal's RPS proposed-deletion record confirms NIAH 11344029 as a historic Georgian house with a central Doric portico, but the matched footprint is named Saint Sylvester's GAA Club. Identify the original frontage/portico rather than snapping to the modern complex centroid. |
| 11362032 | Farmleigh gate lodge | NIAH's survey listing describes a c.1880 gate lodge; Fingal's risk register labels the same registration “Farmleigh House”, and the matched polygon is named Farmleigh House. Treat as a component-identity conflict; find the lodge, not the principal house. |

## Important findings

### 11201146 — catalogue identity issue

NIAH registration 11201146 is a monument known as Sarsfield's Monument. Its coordinate pair, provisionally interpreted as Irish Grid, agrees with the current archive point to approximately 1.6 m. The matched footprint also identifies Sarsfield Monument. The current catalogue title “Lucan House” should not remain as the object name. The NIAH record notes the monument was moved historically, so field confirmation of its present location remains necessary.

### 11336001 — published coordinate disagreement

The NIAH individual page publishes 322592,249921. Under the provisional Irish Grid interpretation, this transforms to approximately 53.485238,-6.153948. Fingal's Broadmeadow Way appendix separately gives ITM 722514,749946, transforming to approximately 53.485236,-6.154334. The candidates differ by approximately 25.6 m. The Fingal point is much closer to the current archive coordinate. Do not select either source without checking the official downloadable NIAH CSV/GIS metadata and the physical pump.

### 11344029 and 11362032 — footprint identity traps

The Malahide record is a historic Georgian house now associated with a modern GAA club address/footprint. The Farmleigh registration is a gate lodge, while the Fingal risk register and matched footprint use the principal-house label. Both cases demonstrate why a nearby polygon is not enough: the correct registered component must be identified.

## Source register

- NIAH 11201146, Sarsfield's Monument: https://www.buildingsofireland.ie/buildings-search/building/11201146/sarsfield-monument-lucan-house-demesne-lucan-south-dublin-county
- NIAH 11305017, Balbriggan Lighthouse: https://www.buildingsofireland.ie/buildings-search/building/11305017/balbriggan-harbour-balbriggan-balbriggan-dublin
- NIAH 11336001, The Square, Donabate: https://www.buildingsofireland.ie/buildings-search/building/11336001/the-square-donabate-donabate-co-dublin
- Fingal Way Constraints Study, Table 3: https://www.fingal.ie/sites/default/files/2021-04/fcw-constraints-study.pdf
- Broadmeadow Way EIAR Constraints Report, Appendix 1: https://consult.fingal.ie/ga/system/files/materials/12446/Broadmeadow%20Way-Vol%204A-EIAR%20Constraints%20Report%20Appendix%201%20%28May%202019%29.pdf
- Fingal Proposed Deletions, RPS 427 / NIAH 11344029: https://consult.fingal.ie/ga/system/files/materials/4389/Proposed%20Deletion%20-%20Building%20or%20Structure.pdf
- Fingal Proposed Deletions table: https://consult.fingal.ie/en/system/files/materials/4389/PROPOSED%20DELETIONS%20-%20Table_0.pdf
- NIAH survey listing, 11362032: https://www.buildingsofireland.ie/buildings-search/?county=DU&date_from=&date_to=&group=&location_type=building&query=&search_page=20&town=&townland=&type=
- Fingal Cultural Heritage & Climate Change Risk Assessment, Appendix E: https://www.fingal.ie/sites/default/files/2021-07/fingal-cultural-heritage-risk-assessment-report_1.pdf
- NIAH Data Download and coordinate formats: https://www.buildingsofireland.ie/niah-data-download/

**Batch conclusion:** The key outcomes are a catalogue naming error for Sarsfield's Monument, a 25.6 m published coordinate discrepancy for the Donabate pump, and two component-identity traps at Malahide and Farmleigh. No production coordinates or map pins changed.
