# CICAN Visual Discovery — Prototype

Open the prototype at:

https://cicangeorgealin.github.io/cican-dublin/visual-discovery/

## What it does

- Accepts a Dublin building/object name, optional address and optional coordinates.
- Searches Wikimedia Commons for image-file candidates.
- Displays available creator, date, image dimensions and licence metadata.
- Opens the original Commons file page so the reviewer can inspect the photograph and its full rights statement.
- Opens Google Maps / Street View separately using supplied coordinates or a place search.
- Saves selected candidates in browser-local storage.
- Exports a JSON shortlist with the location, image URL, source page, creator, licence metadata and review status.

## Important limits

This is a discovery and review prototype, not an automatic publisher. A search result is not proof that the image depicts the exact object. A licence label is not final legal approval: inspect the individual file page and comply with attribution, share-alike and other conditions before publication. Candidates are explicitly marked unverified and are not added to the archive.

The tool does not capture Google Maps / Street View screenshots or copy Google imagery. Street View is opened for visual comparison only.

The prototype searches Wikimedia Commons only. Geograph and institutional collections can be added as further sources after their access methods and item-level licence metadata are checked.

## First test

1. Open the prototype URL on a phone or computer.
2. Enter a known location, for example `Dublin City Hall`.
3. Optionally add its address and coordinates.
4. Select **SEARCH REUSABLE PHOTOGRAPHS**.
5. Open **SOURCE & LICENCE** for a candidate and compare it with the building.
6. Save a candidate and export the JSON shortlist.

Shortlist data is stored only in that browser/device until exported. Clearing browser site data can remove it. No GitHub authorisation or manual image upload is required for this prototype.
