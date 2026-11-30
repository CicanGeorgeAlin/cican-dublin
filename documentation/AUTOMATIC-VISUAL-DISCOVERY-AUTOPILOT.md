# CICAN Automatic Visual Discovery — Autopilot Preview

Live preview: https://cicangeorgealin.github.io/cican-dublin/visual-discovery/

## User workflow

1. Open the preview.
2. Press **START AUTOMATIC DISCOVERY** once.
3. Leave the page open while it processes the Dublin NIAH inventory.
4. Pause or resume at any time. The inventory, cursor and collected candidate metadata are saved in IndexedDB on the same device.
5. Export the candidate report when the scan has progressed or completed.

The tool queries the official NIAH ArcGIS Feature Service for records whose COUNTY field is Dublin, then searches Wikimedia Commons sequentially for each record using the building name and town. It stores up to three candidate images per record, including the source file page, original image URL, thumbnail URL, creator, date and licence metadata. It deliberately slows requests to avoid hammering the Commons API.

## Rights and evidence rules

- Candidate results are machine-discovered leads, not verified object matches.
- Every candidate is marked UNVERIFIED_MATCH.
- The Commons file page is retained for human review of attribution and exact licence terms.
- The NIAH inventory source is acknowledged separately from image rights.
- Google Maps / Street View is only opened for location comparison. The app does not take screenshots or extract Google imagery.
- The prototype does not download, compress or publish images into the production archive.
- No image is automatically treated as approved merely because its licence metadata looks reusable.

## Scope and limitations

The current automatic source is the official NIAH Dublin County inventory (including the Dublin local-authority area). It is not yet a complete inventory of every non-NIAH object, street detail, inscription or archaeological feature in the wider CICAN archive. Wikimedia Commons search is the first image source; Geograph and institutional repositories are future adapters.

The scan is deliberately sequential and may take hours for thousands of records. Keep the page open. Mobile operating systems can suspend background tabs; saved progress can be resumed on the same browser/device. IndexedDB data is local to that browser and is not synchronised to GitHub or another device.

## Data sources

- NIAH Feature Service: https://services-eu1.arcgis.com/HyjXgkV6KGMSF3jt/ArcGIS/rest/services/NIAHBuildingsOpenData/FeatureServer/0
- NIAH dataset and CC BY 4.0 dataset licence: https://data.gov.ie/dataset/national-inventory-of-architectural-heritage-niah-national-dataset
- Wikimedia Commons API: https://commons.wikimedia.org/w/api.php
