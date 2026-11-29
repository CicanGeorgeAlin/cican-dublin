# CICAN Dublin — Public Art Discovery Batch 202

**Research date:** 29 November 2026  
**Scope:** Additional Dún Laoghaire-Rathdown public-art source, separate from the DLR Sculpture Trail dataset already recorded in Batch 201.  
**Publication status:** Source verified; raw resource not yet ingested. No catalogue objects or map pins are created by this research note.

## Source D — DLR Public Art (2017 public-art audit)

- Publisher: Dún Laoghaire-Rathdown County Council.
- Dataset: Public Art DLR.
- Official dataset page: https://data.smartdublin.ie/dataset/public-art-dlr
- data.gov.ie page: https://data.gov.ie/dataset/public-art-dlr
- CSV resource: https://data.smartdublin.ie/dataset/79361b9b-98a6-4830-b0b4-c381e568916d/resource/9d75a12c-05ff-4d82-861b-7244b48dc786/download/publicartsculptures_dlr.csv
- GeoJSON resource: https://data.smartdublin.ie/dataset/79361b9b-98a6-4830-b0b4-c381e568916d/resource/53f50acb-8506-44ca-be03-3923b50a3a51/download/publicartsculptures_dlr.geojson
- Datastore resource: https://data.smartdublin.ie/datastore/dump/a3d92236-fa73-4819-aa63-aa9b5c038b5f
- Licence: Creative Commons Attribution 4.0 (CC BY 4.0).
- Dataset description: public artworks, including sculptures and memorials, based on a 2017 public-art audit.
- Data resource last updated: 8 October 2021. Metadata update dates must not be interpreted as a new field survey.
- Geographic reference: Irish Transverse Mercator, EPSG:2157; the source advertises both latitude/longitude and ITM coordinates.
- CSV resource size: 18,713 bytes.

### Published data dictionary

The CSV resource lists these fields: `OBJECTID`, `Name`, `Title`, `Descriptio`, `Location`, `year`, `Latitude`, `Longitude`, `ITM_X`, and `ITM_Y`. The datastore dictionary uses `Description` rather than the truncated CSV heading `Descriptio` and also exposes geometry. Preserve source field names in the raw evidence record and document any normalized field mapping.

### Important access and location caution

The publisher specifically notes that **River Gods/Ecosystem** is under the remit of Irish Water and viewing is by appointment only. Do not imply unrestricted public access. Record this as an access caution if the artwork is ingested.

### Reconciliation and import rules

1. Fetch the original CSV and/or GeoJSON into the repository workflow and retain an immutable source snapshot with retrieval date, URL, licence and checksum.
2. Parse every source row; record the actual row count rather than estimating it from file size or search results.
3. Keep the 2017 audit provenance and 2021 data-update date distinct from the 2025 metadata update.
4. Preserve source-provided latitude/longitude and ITM values independently. Confirm the declared CRS and validate coordinate ranges before use. Do not silently substitute a transformed point for the original values.
5. Compare candidates against both the existing DLR Sculpture Trail source and the master catalogue. These two DLR datasets may overlap; never add a second record solely because the same work appears in a second dataset.
6. Match by normalized title/name, artist, location and coordinate proximity, then manually inspect ambiguous matches. Different works at one site remain separate where source evidence distinguishes them.
7. Keep coordinates null when the source has no defensible point. Source-derived coordinates must never be labelled founder GPS or field-verified.
8. Create object, source and visual-workflow entries together only after reconciliation and schema validation. Do not reuse dataset photographs without separate image-rights review.

## Publication gate

This research note is not an import. The source resource itself has not yet been downloaded and parsed in this workflow, so the number of records, individual artwork identities, duplicates and coordinate validity remain unverified. No catalogue count or map coverage total should change until those checks pass.

## Evidence references

- DLR dataset description, publisher, CC BY 4.0, resource list and EPSG:2157: https://data.gov.ie/dataset/public-art-dlr?package_type=dataset
- CSV resource page, data last-updated date, file size and field dictionary: https://data.smartdublin.ie/dataset/public-art-dlr/resource/9d75a12c-05ff-4d82-861b-7244b48dc786
- Datastore field dictionary and point geometry: https://data.smartdublin.ie/dataset/public-art-dlr/resource/a3d92236-fa73-4819-aa63-aa9b5c038b5f
- Separate DLR Sculpture Trail source, which must be deduplicated against this dataset: https://data.gov.ie/en_GB/dataset/sculpture-trail-dlr
