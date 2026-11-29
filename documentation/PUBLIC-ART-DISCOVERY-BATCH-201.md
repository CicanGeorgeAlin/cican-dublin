# CICAN Dublin — Public Art Discovery Batch 201

**Research date:** 29 November 2026  
**Scope:** Public sculpture, monuments and memorials outside the NIAH Building Survey import stream.  
**Publication status:** Research candidates documented; no unverified coordinates or guessed map pins added.

## Why this batch matters

The four-authority NIAH Building Survey reconciliation is complete, but it does not exhaust public art, commemorative works or other non-building heritage. This batch establishes three council-published discovery streams for the next catalogue import.

## Source A — Dún Laoghaire-Rathdown Sculpture Trail

- Publisher: Dún Laoghaire-Rathdown County Council.
- Dataset: Sculpture Trail DLR.
- Stated coverage: 39 public sculptures and monuments.
- Fields advertised by the source: object ID, name, title, description, location, year, latitude, longitude, ITM X and ITM Y.
- Licence: Creative Commons Attribution 4.0 (CC BY 4.0).
- CSV resource: https://data.smartdublin.ie/dataset/f8c55b67-ceba-4840-8df1-dd049ae91938/resource/6adbea73-c3c5-4bec-a614-61808738b8a6/download/sculpturetrail_dlr.csv
- GeoJSON resource: https://data.smartdublin.ie/dataset/f8c55b67-ceba-4840-8df1-dd049ae91938/resource/8c72c7f7-3a4d-42c6-9c6a-c3b6d5f4bca3/download/sculpturetrail_dlr.geojson
- Metadata page: https://data.gov.ie/en_GB/dataset/sculpture-trail-dlr/resource/6adbea73-c3c5-4bec-a614-61808738b8a6
- Import rule: use the CSV/GeoJSON values as source-derived data, retain original coordinates and CRS metadata, preserve artist/title/description/year, deduplicate against the current master catalogue, and do not reuse any linked photographs without separate rights review.

The source metadata page explicitly states the 39-piece count, fields and CC BY 4.0 licence. Its data last-updated date is 8 October 2021; metadata was updated 19 June 2025. Do not describe the underlying 2021 records as newly surveyed in 2025.

## Source B — Dublin City Council Public Artworks

- Publisher: Dublin City Council.
- Scope: permanent public artworks owned by the Council; the dataset defines artwork as sculpture, statue or memorial.
- Spatial fields: latitude/longitude points and a Google Maps location link.
- Resources: CSV and KML.
- Licence: Creative Commons Attribution 4.0.
- Dataset page: https://data.gov.ie/dataset/public-artworks-in-dublin-city
- Smart Dublin landing page: https://data.smartdublin.ie/en/dataset/public-artworks-in-dublin-city
- Import rule: ingest only after the actual CSV/KML is downloaded and parsed; preserve original title, description and coordinate fields; verify duplicates and coordinate validity.

The published description says the data was last reviewed/updated July 2021. Metadata changes after that date do not imply that every artwork was re-surveyed.

## Source C — South Dublin County Council Public Art

- Publisher: South Dublin County Council.
- Official searchable catalogue: https://www.southdublin.ie/artsworks/artworklist.aspx
- The official catalogue currently displays 42 search results and provides individual artwork pages, locality information, artists, descriptions and, in some records, photographs and contextual notes.
- Council overview: https://www.sdcc.ie/en/services/sport-and-recreation/arts/public-art/
- Import rule: catalogue each work only after opening its individual council record; capture exact location text, artist, year and description; obtain defensible coordinates from an authoritative spatial source or keep latitude/longitude null. A locality name is not an exact GPS point.

### Individually opened council records

1. **Anne Devlin** — artist Clodagh Emoe; year 2003; location Rathfarnham Village. The council describes a life-size bronze statue commemorating Anne Devlin and her role in the 1803 Rising. Council record: https://www.southdublin.ie/artsworks/viewwork.aspx?id=36
   - A separate official planning EIAR identifies the statue on the south end of Main Street, Rathfarnham, gives ITM E 714266 / N 728899 and describes the bronze statue. Source: https://www.pleanala.ie/publicaccess/EIAR-NIS/316272/Environmental%20Impact%20Assessment%20Report%20%28EIAR%29/Volume%204/Part%203%20of%204/Chapter%2015%20Archeology%20and%20Cultural%20Heritage/Appendix-A15.1-A15.4.pdf
   - Coordinate handling: retain the published ITM pair as source evidence; convert only with a documented EPSG:2157 → EPSG:4326 transformation and record that the point is source-derived, not founder GPS.

2. **Blip** — artist Corban Walker; located outside South Dublin County Council Offices in Clondalkin. The council describes four stainless-steel elements, including one in the River Camac and three on the paved plaza. Council record: https://www.southdublin.ie/artsworks/viewwork.aspx?id=5
   - The record establishes the artwork and setting but this batch does not assign a coordinate.

3. **Interaction** — artist Michael Bulfin; installed in the courtyard outside South Dublin County Hall. The council describes two stainless-steel poles supporting intersecting steel rings. Council record: https://www.southdublin.ie/artsworks/viewwork.aspx?id=44
   - The record establishes the artwork and setting but this batch does not assign a coordinate.

## Candidate count and deduplication policy

- DLR Sculpture Trail: 39 source-listed works.
- Dublin City Council public art: source-listed works; count must be taken from the downloaded current resource, not guessed from search snippets.
- South Dublin Council public art: 42 search results displayed on the official catalogue at research time. This is a result count, not a count of 42 permanent sculptures; the catalogue includes temporary, media and other art forms.

These three datasets must not simply be summed. They may overlap each other and the existing 7,655-record catalogue. Before publishing, normalize names, compare addresses/locations, compare coordinates within a documented tolerance, and inspect likely matches manually. Distinct artworks at the same site must remain separate if the council records identify them separately.

## Publication gate

No new master objects are added by this research note alone. The raw downloadable resources must be fetched and parsed in the repository workflow, the exact candidates reconciled against `data/objects.json`, and the repository's existing object/source/visual schemas validated before publishing. This prevents a false increase in the catalogue count and avoids guessed coordinates.

## Evidence references

- DLR dataset metadata and CC BY 4.0: https://data.gov.ie/en_GB/dataset/sculpture-trail-dlr/resource/6adbea73-c3c5-4bec-a614-61808738b8a6
- Dublin City Council public art dataset and CC BY 4.0: https://data.gov.ie/dataset/public-artworks-in-dublin-city
- South Dublin County Council public art catalogue: https://www.southdublin.ie/artsworks/artworklist.aspx
- South Dublin Council Anne Devlin record: https://www.southdublin.ie/artsworks/viewwork.aspx?id=36
- South Dublin Council Blip record: https://www.southdublin.ie/artsworks/viewwork.aspx?id=5
- South Dublin Council Interaction record: https://www.southdublin.ie/artsworks/viewwork.aspx?id=44
- Official EIAR Anne Devlin location and ITM coordinates: https://www.pleanala.ie/publicaccess/EIAR-NIS/316272/Environmental%20Impact%20Assessment%20Report%20%28EIAR%29/Volume%204/Part%203%20of%204/Chapter%2015%20Archeology%20and%20Cultural%20Heritage/Appendix-A15.1-A15.4.pdf
