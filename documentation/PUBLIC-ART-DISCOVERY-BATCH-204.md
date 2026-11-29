# CICAN Dublin — Public Art Discovery Batch 204

**Research date:** 29 November 2026  
**Scope:** Dublin Canvas 2025 master tracker and Dublin City Council's 2025 *Art in Parks* second edition, reconciled against the existing CICAN catalogue.  
**Publication status:** Source metadata and guide contents verified. Downloaded spatial records were not successfully parsed in this run. No production objects, map pins or coordinates are added by this research note.

## Source G — Dublin Canvas Public Art (2025 master tracker)

- Publisher: Dublin City Council; dataset hosted by Smart Dublin.
- Dataset landing page: https://data.smartdublin.ie/dataset/dublin-canvas-public-art
- data.gov.ie dataset: https://data.gov.ie/dataset/dublin-canvas-public-art
- CSV resource: https://data.smartdublin.ie/dataset/6342875e-0ab4-444b-bd32-f22a234c1452/resource/eca77cea-eed8-4581-b047-2dfcd472c005/download/dublin-canvas-master-tracker-shared-spring-2025.csv
- GeoJSON resource: https://data.smartdublin.ie/dataset/6342875e-0ab4-444b-bd32-f22a234c1452/resource/58066cda-d1e3-4466-bf3e-c2a2924e0abf/download/dublin-canvas-master-tracker-shared-spring-2025.geojson
- CSV resource ID: `eca77cea-eed8-4581-b047-2dfcd472c005`; GeoJSON resource ID: `58066cda-d1e3-4466-bf3e-c2a2924e0abf`.
- Licence: Creative Commons Attribution 4.0.
- GeoJSON spatial reference: WGS 84 / EPSG:4326.
- CSV resource metadata: 912 total rows, 912 preview rows, approximately 224.8 KiB; data last updated 16 May 2025. The CSV dictionary lists `council_`, `latitude_`, `longitude_`, `gps_`, `artist_`, `artwork_title_`, `location_`, `area_`, `year_`, `status_`, `website_profile_` and `unsafe_`.
- GeoJSON resource metadata: approximately 439.8 KiB; data modified 16 May 2025; metadata later updated 16 October 2025.
- The dataset landing description states 898 traffic-control boxes across the four Dublin local-authority areas and says the May 2025 release is the latest version connecting locations with artist profile pages. The dataset metadata also reports a date range of 2015–2021 and annual update frequency.

### Count and currency discrepancy — do not collapse these figures

The landing description's **898 boxes** and the CSV resource's **912 rows** are different published figures. The source metadata does not explain the 14-row difference. A row is not automatically a unique physical box or a currently installed artwork: rows may include blanks, duplicates, non-installed statuses, unsafe locations or other administrative entries. The metadata's 2015–2021 date range also sits alongside a Spring 2025 tracker. These differences require row-level parsing and publisher clarification; neither 898 nor 912 is accepted here as a verified current installation count.

### Parsing status and next validation gate

The exact CSV and GeoJSON download URLs are confirmed by the official resource metadata, but attempts to retrieve the raw downloads for local parsing failed in this run. Therefore this batch does **not** claim a parsed feature count, coordinate validity rate, authority breakdown, distinct artist/work count or deduplicated object count.

When the raw files can be retrieved:
1. Preserve immutable raw CSV and GeoJSON snapshots, retrieval time, source URLs, HTTP metadata where available, licence and SHA-256 checksums.
2. Parse every row and feature. Report total rows/features, unique source identifiers if present, duplicate rows, blank titles/artists, null or invalid coordinates, geometry types and all distinct status values.
3. Reconcile the 898 description against 912 CSV rows; identify exactly which rows account for the difference rather than silently dropping them.
4. Verify authority values and spatial coverage across Dublin City, Fingal, South Dublin and Dún Laoghaire–Rathdown. Preserve source WGS84 coordinates and distinguish a cabinet location from a precise artwork face/viewpoint.
5. Check every artwork against the complete master catalogue, existing source records and the DCC public-art records. Use title, artist, source row/resource ID, location and coordinate proximity; manually adjudicate collisions and renamed/replaced works.
6. Treat status and safety fields as operationally important. Do not direct visitors to unsafe, removed, temporary or inaccessible cabinets. Recheck present-day installation before publishing visitor directions.
7. Keep artwork profile and photograph URLs as references only. Review image rights separately; CC BY dataset licensing does not by itself establish reuse rights for every linked photograph.

## Source H — Dublin City Council, *Art in Parks*, 2nd Edition (2025)

- Official council page: https://www.dublincity.ie/parks-and-nature/dublin-city-parks/art-parks
- Official 60-page PDF: https://www.dublincity.ie/sites/default/files/2026-02/art-in-parks-2nd-edition-2025.pdf
- Publisher: Dublin City Council, Parks, Biodiversity and Landscape Services / Arts Office.
- The council page identifies this as the second edition of its guide to sculpture in Dublin City parks and open spaces.
- The PDF is titled *Art in Parks, 2nd Edition, 2025*. Its introduction states that the first edition featured 38 sculptures in 21 parks and that the second edition adds 18 new sculptures; it also includes temporary installations exhibited in Merrion Square. These are publication statements, not a live 2026 condition survey.
- The contents list 37 named park/open-space/place sections plus a separate temporary-installations section. Examples include Merrion Square Park, Pearse Square Park, St Patrick's Park, Peace Park, Croppies Memorial Park, Civic Offices, Smithfield Square, Blessington Street Basin, Sean Moore Park, Sandymount Promenade, Herbert Park, Fairview Park, Clontarf Promenade, St Anne's Park, Father Collins Park, Bushy Park, Ballyfermot People's Park, Royal Canal, North Bull Wall and Capital Dock Park.
- The guide supplies artwork titles, artist names, dates, commissioning/donation context and descriptive narratives for individual works. It is a much stronger record-level discovery source than a park-only inventory, but its descriptions and photographs must not be mistaken for exact GPS coordinates or current field observations.

### Individual artwork leads for structured reconciliation

The guide's Merrion Square section explicitly identifies, among others:
- An Dún Cuimhneacháin — National Memorial to Members of the Defence Forces Who Have Died in Service (2008), by Brian King.
- The Oscar Wilde Memorial (1997), by Danny Osborne.
- Bernardo O'Higgins (1995), by Francisco Orellana Pavez.
- Henry Grattan (1982), by Peter Grant.
- George William Russell (Æ) (1985), by Jerome Connor.
- Michael Collins (1990), by Dick Joynt.
- Éire Memorial (1974), by Jerome Connor.
- Joker's Chair — Dermot Morgan Memorial (2002/4), by Catherine Greene.
- Tribute Head III (1975–76), by Elisabeth Frink.

These are candidate artwork identities, not newly created catalogue records. The guide's park-level location is insufficient to create an exact visitor pin. Extract each artwork's page, park/site, source description and any stated placement; then compare against existing archive objects and other official sources. The guide's temporary installations must be kept separate from permanent collection objects and dated by exhibition period.

## Catalogue reconciliation warning — Merrion Square

The current repository already contains archive record **DUB-BLD-6720**, “Merrion Square — park (NIAH 50100398)”. Its description references the Oscar Wilde memorial, Éire and other sculptures within the park. This establishes that the host park is already represented; it does not establish that each artwork has a separate physical-object record. Before adding any Merrion Square sculpture, inspect the full master catalogue, research records and visual inventory for both individual artwork and parent-site matches. Do not duplicate the park record or treat the park centroid/host-building coordinate as an artwork coordinate.

## Source I — Legacy *Art in the Parks* open-data register (2016 data)

- Dataset: https://data.smartdublin.ie/dataset/art-in-the-parks-a-guide-to-sculpture-in-dublin-city-council-parks
- XLS resource: https://data.smartdublin.ie/dataset/95161610-6271-4be8-980c-f53921eb279f/resource/79248e1c-b2b7-4636-a2af-ca9f79d5d248/download/public-art-register-art-in-the-parks.xls
- Shapefile resource: https://data.smartdublin.ie/dataset/95161610-6271-4be8-980c-f53921eb279f/resource/7c16f21d-b8c7-434c-97f7-edc2e1214792/download/artintheparkssculpturelocations.shp
- Licence: Creative Commons Attribution 4.0.
- The workbook dictionary includes GIS ID, GIS NAME, DCC Ref, Artwork, Artist Name, Artist's Dates, Date of Work, Type, Medium, Dimensions, Inscription, Signed, Duration, Location, Area, EASTING, NORTHING, Commissioned by, Owned by and four photo-reference fields.
- Resource data last updated 22 January 2016; metadata last updated 22 September 2026. Do not interpret the metadata refresh as a new survey.
- The separate shapefile resource is a spatial counterpart, but its projection must be read from the complete shapefile bundle (.prj) before any coordinate transformation. Do not infer the CRS from the workbook's EASTING/NORTHING field names alone.
- The workbook and shapefile downloads could not be retrieved and parsed during this run. No record count or coordinate values are claimed.

### Cross-source reconciliation plan

Use the 2025 council guide as the primary current publication-level inventory, and the 2016 register/shapefile as a structured historical spatial aid. Compare titles, artists, dates, DCC references, GIS IDs, park names and source coordinates. Keep original source values and historical dates. Where the guide adds works not present in the 2016 register, treat them as later leads; where the old register contains works omitted from the 2025 guide, investigate removal, relocation, omission or temporary status before assuming they remain installed.

## Production decision

This batch adds **research and source coverage only**. It does not change:
- master object count;
- NIAH registration count;
- source-record count;
- visual inventory count;
- map-pin count or coordinate coverage.

No object IDs, artwork coordinates, current installation states or image rights are invented. The next safe step is to retrieve and parse the Dublin Canvas CSV/GeoJSON and Art in the Parks workbook/shapefile, then publish only candidates that pass source validation, whole-catalogue deduplication, location precision and access checks.

## Evidence references

- Dublin Canvas dataset and 898-box description, licence, date range and resource list: https://data.gov.ie/dataset/dublin-canvas-public-art
- Dublin Canvas 2025 CSV resource metadata, 912 rows and field dictionary: https://data.smartdublin.ie/dataset/6342875e-0ab4-444b-bd32-f22a234c1452/resource/eca77cea-eed8-4581-b047-2dfcd472c005
- Dublin Canvas 2025 GeoJSON resource metadata and WGS84 resource: https://data.smartdublin.ie/dataset/6342875e-0ab4-444b-bd32-f22a234c1452/resource/58066cda-d1e3-4466-bf3e-c2a2924e0abf
- Dublin City Council *Art in Parks* second-edition page: https://www.dublincity.ie/parks-and-nature/dublin-city-parks/art-parks
- Dublin City Council *Art in Parks*, 2nd Edition, 2025: https://www.dublincity.ie/sites/default/files/2026-02/art-in-parks-2nd-edition-2025.pdf
- Legacy Art in the Parks dataset and workbook metadata: https://data.gov.ie/en_GB/dataset/art-in-the-parks-a-guide-to-sculpture-in-dublin-city-council-parks/resource/79248e1c-b2b7-4636-a2af-ca9f79d5d248
- Legacy Art in the Parks shapefile resource: https://data.gov.ie/dataset/art-in-the-parks-a-guide-to-sculpture-in-dublin-city-council-parks/resource/7c16f21d-b8c7-434c-97f7-edc2e1214792
