# Physical Positioning Verification — Stage 1A

**Project:** CICAN DUBLIN  
**Scope:** 7,535 public NIAH Building Survey registrations across Dublin City, Fingal, South Dublin and Dún Laoghaire–Rathdown.  
**Status:** Audit protocol established; footprint reconciliation must be run and reviewed before any coordinate is promoted.

## Why this work is necessary

The public catalogue has complete WGS84 and ITM coordinate pairs, but these are source-derived positions, not founder GPS fixes. NIAH's published dataset metadata says its existing point centroids were digitised relative to OSI 6-inch mapping and that revisions may be needed against larger-scale mapping. Decimal places do not establish positional accuracy.

The official NIAH Building Footprints ArcGIS layer provides polygon geometry and an eight-digit `REG_NO` field. A polygon can establish the mapped outline of a building more precisely than a general point centroid. It still cannot identify an exact doorway, plaque, pavement light, benchmark or other micro-feature without separate evidence.

## Official sources

1. [NIAH Building Footprints Feature Service](https://services-eu1.arcgis.com/v5dOXTEOb7ZHdNyQ/ArcGIS/rest/services/NIAH_Building_Footprints/FeatureServer)
2. [NIAH Building Footprints layer schema](https://services-eu1.arcgis.com/v5dOXTEOb7ZHdNyQ/ArcGIS/rest/services/NIAH_Building_Footprints/FeatureServer/0) — polygon geometry; `REG_NO`, address and descriptive attributes.
3. [NIAH National Dataset metadata](https://data.gov.ie/dataset/national-inventory-of-architectural-heritage-niah-national-dataset) — ITM is the official coordinate reference for quotation; legacy centroid provenance and limitations are documented.
4. [NIAH Data Download](https://www.buildingsofireland.ie/niah-data-download/) — registration-number-indexed records and location fields.

## Audit implementation

Run:

```bash
node scripts/audit-niah-footprints.mjs
```

The script:

- Queries the official footprint layer in registration-number batches derived from the archive catalogue. It does not rely on a potentially inconsistent county text filter.
- Retrieves polygon features in safe object-ID batches.
- Matches polygon `REG_NO` values to the canonical public catalogue.
- Tests whether the current catalogue point falls inside the corresponding footprint.
- Calculates an area-weighted polygon centroid and point-to-centroid distance as review aids.
- Calculates an approximate local-plane distance from the current point to the nearest matched polygon boundary, helping prioritise outside-footprint review without claiming survey accuracy.
- Reports the source layer's footprint counts by county and the registration-prefix coverage so missing source coverage is not confused with an incorrect catalogue coordinate.
- Produces prioritised queues for points outside all matched footprints and points touching polygon boundaries.
- Writes an explicit positioning outcome row for every catalogue record, including records with no footprint match; also lists duplicate footprint references.
- Writes `audit/niah-footprint-positioning-audit.json`.

The audit is deliberately read-only: it does not change public coordinates or map pins. Its centroid distances are approximate review aids only, never automatic replacement coordinates.

## Positioning classes

| Class | Meaning | Permitted action |
|---|---|---|
| `SOURCE_DERIVED` | Official NIAH point only | Keep provenance explicit; not exact-position verified |
| `POINT_WITHIN_OFFICIAL_FOOTPRINT` | Existing point falls inside matched NIAH polygon | Building-level spatial corroboration; not entrance/micro-feature proof |
| `POINT_OUTSIDE_ALL_MATCHED_FOOTPRINTS_REVIEW_REQUIRED` | Existing point falls outside every matched polygon for the registration | Investigate geometry, source point, registration match and mapping alignment; use approximate boundary distance only to prioritise review; do not auto-correct |
| `NO_FOOTPRINT_MATCH` | No polygon matched by registration number | Determine whether non-building asset, missing polygon or data conflict |
| `FIELD_GPS_VERIFIED` | Founder records a field GPS fix at the actual target feature | Promote only with date, device/accuracy metadata, photographs and explicit target description |
| `MICRO_FEATURE_POSITION_VERIFIED` | Individual detail is identified and physically positioned | Requires direct visual/field evidence; host-building point is insufficient |

## Manual verification standard

A record may only be marked field-verified when the evidence records:

- The exact physical target (whole building, entrance, plaque, boundary stone, pavement feature, etc.).
- Date and time of observation.
- GPS latitude/longitude and reported horizontal accuracy, where available.
- Whether the fix was captured at the feature or from a nearby safe public position.
- A direct photograph showing the feature and enough context to identify it.
- Any offset between the safe GPS observation point and the physical feature.
- Access restrictions and whether the feature was visible from a lawful public place.

Never fabricate a GPS accuracy radius. If the device does not report accuracy, store it as unknown.

## Decision rules

- Never overwrite an official NIAH coordinate merely because a footprint centroid looks better.
- A point inside a polygon supports building-level alignment, not exact entrance positioning.
- A point on a polygon boundary is ambiguous and requires review; do not silently classify it as inside or outside.
- A point outside all matched polygons is a review flag, not proof that the NIAH coordinate is wrong; projection, footprint coverage, parcel/site layout and source vintages must be checked.
- Multiple footprint polygons for one registration may be legitimate parts of a larger registered site; assess the full group before drawing conclusions.
- For multi-building sites, distinguish the registered site from each component structure.
- For micro-features, create or retain a separate child object with its own evidence and location rather than reusing a host building's point as if exact.
- Keep source-derived, footprint-corroborated, imagery-estimated and founder-field-verified positions visibly distinct.

## First live footprint audit — 29 November 2026

The read-only GitHub Actions audit retrieved 33,395 footprint polygons and generated exactly 7,535 outcome rows for 7,535 unique catalogue registrations. It found 1,435 registrations with at least one matched footprint and 6,100 without a match in this service. Of the matched records, 1,120 source points fell inside a matched polygon, 85 touched a polygon boundary, and 230 fell outside all matched polygons. There were 221 registrations with multiple footprint polygons; these are treated as potentially multi-building sites, not duplicates.

The footprint service's Dublin-area coverage is incomplete: its county attributes include 992 Fingal and 974 South County Dublin polygons, but no Dublin City or Dún Laoghaire–Rathdown features. Therefore, the 6,100 no-match outcomes are not evidence that the source coordinates are wrong. They include areas for which this particular footprint layer has no corresponding coverage. See the draft audit pull request and its GitHub Actions artifact for the full per-record report and county distribution.

The v1.3 audit also classifies asset-form applicability: 5,633 records are building-footprint-comparison relevant, 349 are non-building features for which a building footprint is not an appropriate primary test, 20 are complex sites/landscapes requiring site-level review, and 1,533 need manual asset-form classification. Of the 230 outside-footprint records, 121 are currently classed as building-relevant, 80 still need manual asset-form classification, 27 are non-building features, and 2 are complex sites. Distance-based priorities are 8 high (>500 m), 6 elevated (100–500 m), 29 moderate (25–100 m), and 158 near-boundary (<25 m); these are triage categories, not measured coordinate error.

Among the 230 outside-footprint records, the approximate nearest-boundary triage distances place 12 above 500 m, 9 between 100–500 m, 31 between 25–100 m, and 178 under 25 m. These values are review priorities only; they are not survey-grade positional errors. The 85 boundary contacts remain ambiguous.

## Completion gate

Do not close Physical Positioning Verification until every one of the 7,535 registrations has a documented outcome:

1. Matched building footprint and point relationship assessed; or
2. No footprint expected / not applicable, with reason; or
3. Manual review required, with an explicit research or fieldwork action.

The separate micro-feature inventory must also distinguish host-building coordinates from exact feature coordinates. A 100% completed audit queue means every record has been assessed, not that every site has a field GPS fix.
