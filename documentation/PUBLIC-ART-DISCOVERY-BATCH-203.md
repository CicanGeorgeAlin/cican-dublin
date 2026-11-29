# CICAN Dublin — Public Art Discovery Batch 203

**Research date:** 29 November 2026  
**Scope:** Fingal County Council's official Public Art spatial dataset and a named Skerries public-art trail.  
**Publication status:** Authoritative sources identified and documented. Raw GeoJSON was not ingested in this batch; no new catalogue objects or coordinates are claimed.

## Source E — Fingal County Council Public Art (FCC)

- Publisher: Fingal County Council.
- Dataset: Public Art FCC.
- Official council overview: https://www.fingal.ie/public-art
- Open-data resource page: https://data.gov.ie/dataset/42444375-9152-48d8-853e-7effdcf0735c/resource/9339caaf-0607-42a3-a1de-048e1001d163
- Direct GeoJSON endpoint: https://data.fingal.ie/api/download/v1/items/a8d49e13dfb245e292177688c4226c0b/geojson?layers=0
- Licence: Creative Commons Attribution 4.0.
- Publisher's description: a list of public artworks within Fingal County Council's administrative area, including sculptures and murals, with artist details and mapped installation locations.
- Data last updated: 9 February 2025.
- Metadata last updated: 22 September 2026. These dates must remain distinct; metadata refresh is not evidence that the artwork layer was resurveyed.
- Format: GeoJSON; declared media type application/vnd.geo+json.

### Ingestion requirements

1. Download the exact GeoJSON endpoint and retain the original response as an immutable source snapshot, recording retrieval timestamp, HTTP metadata where available, licence, URL and SHA-256 checksum.
2. Parse the FeatureCollection and report its actual feature count, geometry types, property keys, null/empty geometry count and invalid-coordinate count. Do not infer the record count from metadata or search snippets.
3. Preserve original feature IDs, properties, geometry and coordinate values. Record the source CRS and confirm axis order before transformation or map use.
4. Check every candidate against the master catalogue and all existing public-art source records. Match title, artist, locality, source ID and spatial proximity; manually adjudicate ambiguous matches.
5. Keep different works separate when the council source distinguishes them, even if they share a park, plaza or street. Do not create duplicates simply because a work appears in multiple authority datasets.
6. Mark coordinates SOURCE_DERIVED unless separately fixed by founder field GPS. A GeoJSON point is not a founder GPS observation and does not prove present-day condition or public access.
7. Preserve access restrictions, temporary/permanent status, ownership and any source caveats. Do not assume that every mapped work is freely accessible at all times.
8. Create object, source and visual-workflow records together only after schema validation and full-catalogue deduplication. No linked image is copied without separate rights review.

## Source F — St Patrick's Way & Art Trail, Skerries

Official Fingal Arts Office trail page: https://fingalarts.ie/public-art/public-realm/st-patricks-way-and-art-trail/

The official trail description establishes:

- The trail is in Skerries, County Dublin, and is designed as an approximately 5 km walking experience.
- Its route connects multiple locations from Skerries Mills to South Strand, North Beach and the town centre.
- The art trail includes public artworks commissioned by Fingal County Council's Public Art Programme.
- The five artists named in the official description are Atsushi Kaga, Bennie Reilly, Liliane Puthod, Marie Farrington and Mary Conroy.
- The commissioning programme involved small-scale public-art commissions responding to the Skerries landscape, with artist development and a Leitrim Sculpture Centre residency.
- The page described a further Jackie McKenna artwork celebrating St Patrick as planned future work at the time of publication. Treat that as a historical programme statement, not confirmation of current installation. Verify its present status before cataloguing it as installed.

### Record-level publication gate

The accessible trail overview does not provide a complete itemized list of the five works, exact artwork titles, individual locations, coordinates, materials or current installation status. Do not create five guessed records or place five pins from the trail overview alone. Retrieve the official trail mapboards, council commission records and artist/project pages, then document each work individually. The 5 km trail extent is not a substitute for artwork coordinates.

## Additional high-value discovery leads

1. **Dublin Canvas Public Art** — official Dublin City Council dataset describing 898 traffic-control-box art locations across all four Dublin local-authority areas. The published dataset says it includes artist, artwork title, location and links to artwork image/profile pages; it was created Spring 2025 and the May 2025 dataset is described as the latest version on the source page. CC BY 4.0. Dataset: https://data.gov.ie/dataset/dublin-canvas-public-art. Do not treat 898 as a confirmed current installed count without parsing and reconciling the actual resource.
2. **Art in the Parks — A Guide to Sculpture in Parks DCC** — Dublin City Council dataset listing sculptures in public parks with names, detailed descriptions and photographs. Source discovery listing: https://data.gov.ie/en_GB/dataset?tags=arts+and+artists. The actual downloadable resource and image rights require inspection before import.
3. **Public Artworks DCC** — permanent Dublin City Council-owned sculptures, statues and memorials with latitude/longitude and map links; CC BY 4.0. The source states its data was last reviewed/updated July 2021, so current existence and access require verification. Dataset: https://data.gov.ie/dataset/public-artworks-in-dublin-city.
4. **Public Art SDCC** — South Dublin County Council's public-art spatial dataset is available in CSV, GeoJSON, KML and shapefile formats. Dataset landing/map view: https://data.smartdublin.ie/dataset/mapview/bec43abd-ebe7-416c-9290-0510cbba1917. Reconcile against the council's individual artwork pages already documented in Batch 201.

## Evidence and scope safeguards

- This batch adds a research record only. It does not change the production master-object count, source count, visual-record count or map coverage.
- The Fingal GeoJSON endpoint was identified from the official open-data resource metadata, but the raw resource could not be fetched and parsed during this run. Actual feature count, individual feature names, coordinates and duplicates therefore remain unverified.
- The Skerries trail overview is sufficient to establish the trail and the five named participating artists, but not enough to establish five discrete artwork records or exact pins.
- Source-provided points remain SOURCE_DERIVED; transformed coordinates must retain the original source coordinates, CRS, transformation method and accuracy caveat.

## Evidence references

- Fingal County Council Public Art programme: https://www.fingal.ie/public-art
- Fingal Public Art FCC GeoJSON metadata and CC BY 4.0: https://data.gov.ie/dataset/42444375-9152-48d8-853e-7effdcf0735c/resource/9339caaf-0607-42a3-a1de-048e1001d163
- Fingal St Patrick's Way & Art Trail, Skerries: https://fingalarts.ie/public-art/public-realm/st-patricks-way-and-art-trail/
- Dublin Canvas Public Art dataset: https://data.gov.ie/dataset/dublin-canvas-public-art
- Art in the Parks DCC dataset discovery: https://data.gov.ie/en_GB/dataset?tags=arts+and+artists
- Public Artworks DCC: https://data.gov.ie/dataset/public-artworks-in-dublin-city
- Public Art SDCC: https://data.smartdublin.ie/dataset/mapview/bec43abd-ebe7-416c-9290-0510cbba1917
