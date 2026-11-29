# Physical Positioning Review — Batch 023

**Date:** 2026-11-29  
**Scope:** Five further NIAH registrations from the outside-footprint review queue.  
**Safety:** No production coordinates or map pins changed. No point promoted to field-verified.

## Review table

| Registration | Asset | Main finding |
|---|---|---|
| 11362051 | College Road c.1890 cast-iron pump | Provisional NIAH page transform is approximately 15.2 m from current point; local heritage-tour material confirms the College Road pump context. |
| 11323015 | Main Street, Lusk c.1900 pump | Provisional NIAH page transform is approximately 12.9 m from current point. The matched building footprint is on Skerries Road and is not a suitable pump reference. |
| 11359018 | Howth Catholic Church belfry | Named Saint Mary's Belfry footprint; provisional page transform approximately 15.6 m from current. Separate from church registration 11359017. |
| 11202008 | St Edmondsbury former byre | Provisional page transform approximately 24.3 m from current; estate-group component and unnamed footprint need reconciliation. |
| 11350007 | Kinsaley Hall farmhouse | High-priority coordinate conflict: provisional NIAH page transform approximately 59.9 m from current, two named footprints, and a secondary report with a different coordinate pair labelled NGR. |

## Detailed findings

### 11362051 — College Road water pump, Castleknock

NIAH identifies a round-profile cast-iron water pump c.1890 with curved handle and publishes 309006, 237057. A provisional EPSG:29902 interpretation transforms to 53.37269047, -6.36296400, approximately 15.2 m from current. Castleknock TidyTowns' heritage-tour project, supported by Fingal County Council's Heritage Office, includes the old Holy Well and water pump on College Road. This supports the street-level context but does not independently establish the exact pump GPS. The matched footprint is an unnamed adjacent building and is not a suitable reference for street furniture. Retain the current point pending field GPS at the pump base.

### 11323015 — Main Street water pump, Lusk

NIAH identifies a square-profile cast-iron water pump c.1900 with curved handle and publishes 321617, 254630. A provisional EPSG:29902 interpretation transforms to 53.52775181, -6.16680291, approximately 12.9 m from current. The matched official footprint is an unnamed building on Skerries Road, whereas the NIAH object is on Main Street; its centroid is about 96.9 m from current and is not a suitable pump reference. This likely represents an unrelated footprint association. Retain current point and field-check the pump base on Main Street.

### 11359018 — Howth Catholic Church belfry

NIAH identifies the asset's original use as bell tower/stand and describes a limestone and yellow-brick belfry c.1830, covered with ivy and abutting a boundary wall. Page coordinates 328681, 239070 provisionally transform to 53.38634749, -6.06670602, approximately 15.6 m from current. The official footprint is named Saint Mary's Belfry, corroborating the separate structure. NIAH registration 11359017 is the church building; keep the belfry registration distinct. Field GPS should be recorded at the belfry base, with the wall junction photographed.

### 11202008 — St Edmondsbury former byre

NIAH describes a detached irregular-bay double-height former byre c.1870, with roughcast-rendered walls, blocked openings, timber ventilation slats, south and east doorways, slate roof and ridge ventilators. Its appraisal calls it an important part of the estate group. Page coordinates 304138, 235743 provisionally transform to 53.36186927, -6.43650563, approximately 24.3 m from current. The one matched footprint is unnamed and only broadly addressed to Lucan Road. Reconcile the byre against the other St Edmondsbury estate structures and historic mapping before any positional correction.

### 11350007 — Kinsaley Hall farmhouse

NIAH describes a detached three-bay two-storey farmhouse c.1810, with a two-bay two-storey wing, projecting entrance porch and c.1860 rear extension. Page coordinates 322106, 243419 provisionally transform to 53.42696194, -6.16378705, approximately 59.9 m from current. A Greater Dublin Drainage cultural-heritage assessment independently identifies RPS 456 / NIAH 11350007 as Kinsaley Hall and provides coordinate pair 322088, 243404 labelled NGR, with the same building description. That pair has not been transformed because the coordinate reference needs reconciliation. Two named official footprints both lie away from the current point. This is a high-priority source conflict, not a basis for an automatic move. Retrieve official NIAH CSV/GIS ITM data and reconcile the farmhouse, side wing and rear extension. Keep separate from gate lodge 11350008 and Kinsaley House 11350009.

## Source register

- NIAH 11362051, College Road pump: https://www.buildingsofireland.ie/buildings-search/building/11362051/college-road-castleknock-without-phoenix-park-castleknock-dublin
- Castleknock TidyTowns heritage tour report, Little Village Dec 2021/Jan 2022: https://littlevillage.ie/wp-content/uploads/LV-DEC-2022-LO-RES.pdf
- NIAH 11323015, Main Street Lusk pump: https://www.buildingsofireland.ie/buildings-search/building/11323015/main-street-greatcommon-lusk-co-dublin
- NIAH 11359018, Howth belfry: https://www.buildingsofireland.ie/buildings-search/building/11359018/howth-catholic-church-church-street-howth-howth-dublin
- NIAH 11359017, Howth Catholic Church (separate structure): https://www.buildingsofireland.ie/buildings-search/?county=DU&date_from=&date_to=&group=&location_type=building&query=&search_page=16&town=&townland=&type=
- NIAH 11202008, St Edmondsbury byre: https://www.buildingsofireland.ie/buildings-search/building/11202008/lucan-road-south-dublin-county
- NIAH 11350007, Kinsaley Hall: https://www.buildingsofireland.ie/buildings-search/building/11350007/kinsaley-hall-kinsaley-fingal
- Greater Dublin Drainage Alternative Sites Assessment Phase 2, Appendix 6.13.2: https://www.water.ie/sites/default/files/docs/greater-drainage-dublin/alternative-sites-assessment-phase2/Appendix-6_Cultural-Heritage-Assessment.pdf
- NIAH data download and coordinate formats: https://www.buildingsofireland.ie/niah-data-download/

**Batch conclusion:** The Kinsaley Hall record is the strongest conflict requiring follow-up because the page-coordinate interpretation, secondary NGR-labelled coordinate pair, and two matched footprints do not yet reconcile. The two pumps and Howth belfry are small or distinct assets for which building centroids are not appropriate. No production coordinates or map pins changed.
