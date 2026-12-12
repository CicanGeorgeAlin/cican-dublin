# Physical Positioning Review — Batch 024

**Date:** 2026-11-29  
**Scope:** Five further NIAH registrations selected from the current official-footprint review queues.  
**Safety:** No production coordinates or map pins changed. No point promoted to field-verified. Individual-page coordinate transformations remain provisional unless independently identified as ITM.

## Review table

| Registration | Asset | Main finding |
|---|---|---|
| 11305018 | Balbriggan Harbour | Provisional NIAH page transform is approximately 61.6 m from current. Two-pier harbour geometry makes the reference component ambiguous. |
| 11329002 | Newbridge House farmyard complex | Fingal report's explicit ITM coordinate is approximately 7.0 m from current; provisional NIAH page transform is approximately 15.9 m. |
| 11344025 | Malahide Castle entrance gateway | Provisional NIAH page transform is approximately 19.2 m from current. The matched castle footprint is not the gateway. |
| 11362044 | Knockmaroon House stables | Provisional page transform is approximately 1.4 m from current. Footprint centroid/boundary relationship is geometrically unusual and needs inspection. |
| 11215012 | Prospect House estate entrance | Provisional page transform is approximately 1.3 m from current; closest named footprint touches the current point's boundary. |

## Detailed findings

### 11305018 — Balbriggan Harbour

NIAH describes the 1761 harbour as two enclosing limestone piers, with the lighthouse at the end of the east pier. The east pier is largely limestone rubble with a concrete pathway; the west pier is coursed limestone blocks. Page coordinates 320627, 264017 provisionally transform using EPSG:29902 to 53.61227608, -6.17810193, approximately 61.6 m from the current catalogue point.

The matched official footprint service returns two polygons named Balbriggan Harbour. The provisional NIAH transform is within about 0.4 m of the first polygon centroid, but the current point is about 61.6 m from that transformed coordinate. Fingal County Council's 2022 Quay Street archaeological impact assessment independently describes the same two-pier arrangement and distinguishes the lighthouse, railway viaduct and RNLI boathouse, but gives no precise GPS.

**Assessment:** High-priority reference-component conflict. Do not move the point. Define whether the archive record refers to the east pier, west pier, harbour entrance/channel, breakwater or the whole harbour. Keep lighthouse NIAH 11305017 and the viaduct/boathouse separate. Field GPS must be attached to a named physical reference point.

### 11329002 — Newbridge House farmyard complex

NIAH describes a courtyard quadrangle c.1790 comprising two-storey stable blocks, single-storey random-rubble ranges and an adjoining aviary, designed by Robert Mack. Page coordinates 321623, 250091 provisionally transform to 53.48698954, -6.16847144, approximately 15.9 m from current.

Fingal County Council's Broadmeadow Way EIAR Appendix 1, Appendix E/2, AHC 42, independently identifies **Outbuildings — Newbridge House — NIAH 11329002** and explicitly labels the coordinate fields ITM East/North: E721545, N750101. EPSG:2157 transformation gives 53.48687448, -6.16851851, approximately 7.0 m from current. This is stronger independent positional corroboration than the individual-page transformation.

Two matched official footprint polygons are present, likely representing different courtyard blocks. Retain the current point provisionally. Field-check and define whether it denotes the courtyard, entrance, stable block or aviary; do not present it as a verified entrance coordinate.

### 11344025 — Malahide Castle entrance gateway

NIAH classifies this as demesne walls/gates/railings and describes an entrance gateway c.1890 comprising four ashlar limestone piers with cast-iron secondary piers, gates and railings. Page coordinates 321227, 244875 provisionally transform to 53.44023981, -6.17644336, approximately 19.2 m from current.

The matched footprint is named Malahide Castle, not the gateway. The castle centroid is not an appropriate reference for this entrance. The wider NIAH garden survey records multiple entrance and landscape elements across the extensive demesne. Retain current point pending identification of the exact four-pier gateway. Field GPS should be recorded at a defined gate threshold or centreline. Keep separate from gate lodges 11344023 and 11344024.

### 11362044 — Knockmaroon House stables

NIAH describes a detached multiple-bay stable block c.1910 arranged around a courtyard, with two-storey north, south and east blocks, a single-storey west block, and a double-height carriageway arch with clock tower in the east block. Page coordinates 308231, 236258 provisionally transform to 53.36567350, -6.37487619, approximately 1.4 m from current.

The matched footprint is named Knockmaroon House. The audit reports the current point outside the polygon and 13.1 m from its boundary, yet only 2.5 m from the polygon centroid. This is an unusual geometry relationship, potentially involving holes or multipart geometry, and must be inspected at raw ring/component level. It is not a reason to snap the point. Retain current point and field-check the stable courtyard and the principal carriageway arch/clock tower.

### 11215012 — Prospect House estate entrance, Knocklyon

NIAH describes the remains of a former Georgian estate c.1795: entrance gate with carved name plaques to gate posts, some walls and outbuildings. The main house was demolished c.1987. NIAH attributes the sculpted lettering on the gate posts to sculptor Oisín Kelly. Page coordinates 311455, 227240 provisionally transform to 53.28401189, -6.32963478, approximately 1.3 m from current.

The closest of four matched named Prospect House footprints touches the current point's boundary; its centroid is 12.3 m away. Three other same-name polygons are substantially farther away, likely representing other estate elements. Retain current point provisionally. Field GPS should be recorded at the surviving gate-post pair or a clearly defined central entrance reference. Photograph the carved lettering and map walls/outbuildings separately. Do not imply the demolished main house survives.

## Source register

- NIAH 11305018, Balbriggan Harbour: https://www.buildingsofireland.ie/buildings-search/building/11305018/balbriggan-harbour-balbriggan-balbriggan-fingal
- Fingal County Council, Quay Street and Environs Archaeological Impact Assessment (2022): https://consult.fingal.ie/en/system/files/materials/30568/Quay%20St%20Balbriggan%20Part%208%20Archaeological%20impact%2010%2005%202022%20V3.pdf
- Fingal County Council, Broadmeadow Way EIAR Appendix 1, AHC 42, Newbridge House outbuildings: https://consult.fingal.ie/ga/system/files/materials/12446/Broadmeadow%20Way-Vol%204A-EIAR%20Constraints%20Report%20Appendix%201%20%28May%202019%29.pdf
- NIAH 11329002, Newbridge House farmyard: https://www.buildingsofireland.ie/buildings-search/building/11329002/newbridge-house-newbridge-demesne-donabate-co-dublin
- NIAH 11344025, Malahide Castle entrance gateway: https://www.buildingsofireland.ie/buildings-search/building/11344025/malahide-castle-dublin-road-back-road-mabestown-malahide-co-dublin
- NIAH Malahide Castle demesne garden survey FI0071: https://www.buildingsofireland.ie/buildings-search/site/FI0071/malahide-castle-co-du
- NIAH 11362044, Knockmaroon House stables: https://www.buildingsofireland.ie/buildings-search/building/11362044/knockmaroon-house-tower-road-castleknock-without-phoenix-park-co-dublin
- NIAH 11215012, Prospect House: https://www.buildingsofireland.ie/buildings-search/building/11215012/prospect-house-castlefield-avenue-knocklyon-dublin-co-dublin
- NIAH data download and coordinate formats: https://www.buildingsofireland.ie/niah-data-download/

**Batch conclusion:** The strongest independent corroboration in this batch is the Fingal ITM coordinate for Newbridge House outbuildings, approximately 7 m from current. Balbriggan Harbour is the highest-priority unresolved reference conflict because the NIAH coordinate appears tied to one harbour footprint while the archive point is over 60 m away and the registered asset spans two piers. Knockmaroon stables requires raw geometry review due to the unusual centroid/boundary relationship. No production coordinates or map pins changed.
