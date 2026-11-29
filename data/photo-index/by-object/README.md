# Per-location founder photo indexes

This directory stores one small JSON index per archive object.

Filename: `{archive-object-id}.json`

Example: `DUB-MON-0001.json`

Each file has this shape:

```json
{
  "schema_version": 1,
  "object_id": "DUB-MON-0001",
  "photos": []
}
```

The archive does not download this directory or all photo records on startup. It fetches exactly one index when a visitor opens the matching archive record. The index is validated against `schemas/founder-photo-index.schema.json`.

Version 1 permits one primary founder photograph per archive record to keep the free GitHub Pages storage budget predictable. The original photograph must be preserved separately by the photographer; only the compressed WebP derivative is published.

Do not put original photographs in this directory. Image files live under `assets/founder-photos/{object-id}/`.
