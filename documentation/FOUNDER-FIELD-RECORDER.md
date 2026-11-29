# CICAN Founder Field Recorder

## Purpose

The founder field recorder is a mobile-first, founder-operated fieldwork tool for the CICAN Dublin Archive. It connects a selected catalogue object to a dated GPS observation, original photographs, condition notes and access observations.

Entry point: `https://cicangeorgealin.github.io/cican-dublin/field/`

The page is intentionally unlinked from the public map and declares `noindex,nofollow`.

## Privacy and storage model — first release

GitHub Pages is static hosting and does not provide private server-side sessions, a database write API or protected file uploads. This first release therefore uses a **device-local encrypted vault**, not a cloud account.

- The founder creates a strong passphrase on the Pixel 6. The recorder loads a generated compact search index covering every object in the complete master catalogue, not only the 7,535-record NIAH subset. The index contains archive IDs, names, locality/search fields and source-coordinate provenance; it omits long descriptions and source text that the recorder does not need. The current generated index contains 7,655 records and is 3,197,801 bytes (about 3.2 MB), compared with the 35,964,567-byte master catalogue—approximately 91% smaller.
- A key is derived locally with PBKDF2-SHA-256 (310,000 iterations) and used with AES-256-GCM.
- The passphrase and derived key are never sent to the website.
- Field records and original photograph bytes are encrypted before being written to IndexedDB.
- The vault is specific to the browser profile and device where it is created.
- The public website does not receive field observations or photographs.
- A separate encrypted backup can be exported and restored with the same passphrase.
- A decrypted, per-visit handoff JSON can be exported for deliberate founder-controlled review and archive integration. Treat that handoff as sensitive because it contains unencrypted coordinates and photographs.

The route itself is public static code: another visitor can open the blank recorder and create their own local vault, but cannot decrypt or access the founder's vault without the founder's passphrase and device data. This is not yet a server-side founder account or cloud-synchronised private workspace.

Do not store the only copy of field evidence in browser storage. Export encrypted backups regularly and keep a second copy in a secure location. Clearing browser data or losing the device can remove the local vault.

## Field workflow

1. Open the field recorder over HTTPS on the founder's Pixel 6 with mobile data and Android Location enabled.
2. Create the encrypted vault with a unique passphrase of at least 12 characters.
3. Search the complete master catalogue (all physical-object records, including NIAH and non-NIAH objects) by object name, NIAH registration number, address or CICAN object ID.
4. Select the exact catalogue object before capturing anything.
5. Choose what the point represents: physical object, entrance, façade, structure centre, site access, or photographer position.
6. Request five fresh high-accuracy browser geolocation fixes. Saving is disabled until all five have been accepted. Fixes with invalid coordinates, missing accuracy or reported horizontal accuracy worse than 100 m are not accepted. The displayed coordinate is the median of accepted latitude and longitude readings; the median reported accuracy is retained separately.
7. Add original photographs, present-day condition, access observations, a provisional local-authority field clue and notes.
8. Save. The visit is encrypted locally and does not modify the source catalogue.
9. Export an encrypted vault backup. When ready for archive integration, export the specific visit as a decrypted handoff JSON and keep it private.

## Coordinate integrity

- Source-derived NIAH coordinates are shown as a read-only baseline.
- Founder GPS observations are stored separately, with every accepted raw sample, device-reported accuracy and timestamp.
- The point-represents field prevents a photographer's standing position from being mistaken for the object's physical position.
- Phone GPS is an independent field observation, not survey-grade certification.
- Five fixes and a median reduce random variation but do not guarantee true positional accuracy. Repeat visits or survey-grade GNSS may be required for high-importance or difficult locations.
- The recorder does not overwrite official NIAH or CICAN coordinates.
- Local-authority selection is only a provisional field clue. Official spatial assignment remains pending an authoritative point-in-polygon test against licensed, quality-checked boundary geometry.

## Archive workstreams

The recorder supports evidence collection for:

1. Exact physical-object position.
2. Founder GPS verification.
3. Local-authority spatial assignment (final assignment remains a separate GIS validation step).
4. Founder photography and present-day condition.

Registration coverage, coordinate-field completeness, provenance documentation, founder GPS verification, spatial assignment and photographic coverage must remain separate measures.

## Photo handling

Original image bytes are encrypted and retained locally. Up to six photographs of up to 15 MB each can be attached to a visit. The handoff export includes the image bytes encoded in the JSON file. Review image contents, access restrictions, privacy and publication rights before any public release.

## Current limitations and next phase

This release does not automatically upload records or photographs to GitHub Pages. A secure cloud sync requires a separately provisioned backend with founder authentication, storage policies and a server-side write path. Never put a GitHub personal access token or service-role key in browser JavaScript.

The next phase, after the founder tests the recorder on the Pixel 6, is to build a controlled import/review pipeline that validates each handoff against `schemas/field-observation.schema.json`, checks object IDs and duplicates, preserves provenance, processes photographs, and only then publishes approved records.
