# CICAN Dublin — GPS and Navigation Audit
Date: 2026-11-29
Development branch: `feature/navigation-gps-audit-20261129`
Production branch: `main` (unchanged by this audit)

## Scope
Static review of the production MapLibre application, GPS tracking, pedestrian routing, service-worker caching, and place-detail actions. This document distinguishes code inspection from real-device testing.

## Existing functionality confirmed by code inspection

- MapLibre GL JS renders the vector map and clustered archive points.
- The browser Geolocation API is used with `enableHighAccuracy: true`, `maximumAge: 15000`, and `timeout: 60000`.
- GPS fixes with invalid coordinates, missing/non-positive accuracy, reported accuracy above 100 m, stale timestamps older than 15 seconds, and certain implausible jumps are rejected.
- Raw fixes are stored separately in `state.locationLastFix`; a smoothed display position is stored in `state.locationDisplayFix`.
- A live GPS readout displays raw latitude/longitude and the browser-reported horizontal accuracy. A session CSV export includes raw and display coordinates, accuracy, speed/heading, route offset and route progress.
- Walking route origins now require a fresh GPS fix (15 seconds or newer) with reported horizontal accuracy of 35 m or better; weaker fixes remain visible but cannot start or reroute a pedestrian route.
- Walking routes are requested from the public Valhalla endpoint `https://valhalla1.openstreetmap.de/route`.
- The map draws the route, displays manoeuvre instructions, tracks route progress and attempts off-route recalculation. Route progress pauses on fixes worse than ±35 m so weak readings cannot advance turn instructions or route progress.
- If the MapLibre style fails before the map loads, the app now displays an explicit map-unavailable message while preserving access to the archive list; a successful map load removes that fallback.
- Heading-up mode uses device orientation where available.
- The root service worker caches the application shell and archive JSON. It does not cache a complete basemap or provide an offline routing graph.

## Findings and risks

1. **GPS accuracy display already exists.** Do not duplicate it. Improve its presentation only after device testing.
2. **Raw versus smoothed position:** the raw fix is retained for the route origin and CSV evidence, while route progress is evaluated using the smoothed display position. Test the lag/offset behaviour during real walking before changing this logic.
3. **Coordinate semantics:** `coordinate_accuracy_m` is archive metadata and must not be confused with the live device-reported `coords.accuracy`.
4. **Reference coordinates:** records with `SOURCE_DERIVED`, `PARENT_BUILDING_REFERENCE`, or `NIAH_SITE_REFERENCE` must not be presented as exact object positions or public entrances.
5. **Routing endpoint:** the current public Valhalla endpoint is not a guaranteed production SLA. It must be replaced or backed by a managed, monitored service before relying on it for public navigation.
6. **Endpoint snapping:** a route engine may snap a building/site coordinate to a nearby routable pedestrian segment. Exact entrance/approach points require separate evidence and field verification.
7. **Offline gap:** archive data caching is not equivalent to offline maps or offline route calculation. Both require separately licensed/downloadable regional map data and local routing data.
8. **Google Maps fallback:** place-detail navigation now has a secondary link constructed from the record's numeric latitude/longitude, with walking mode. For reference-coordinate records it is explicitly labelled as a reference point and accompanied by an accuracy/access caution.

## Changes on this branch

- Added an `OPEN ARCHIVE COORDINATE IN GOOGLE MAPS` fallback for records with usable coordinates.
- Reference-coordinate records use `WALK TO REFERENCE POINT` and `OPEN REFERENCE POINT IN GOOGLE MAPS` labels.
- Added a warning that source-derived, parent-building and NIAH-site coordinates are not confirmed exact object positions or public entrances.
- Added responsive styling for the additional destination action and warning.

## Coordinate trust gate update

The detail view now treats every destination as a reference point unless the record explicitly carries both `coordinate_status: FIELD_VERIFIED` and `coordinate_role: EXACT_OBJECT_POSITION` or `PUBLIC_ENTRANCE`. Missing, unfamiliar, source-derived, parent-building and NIAH-site classifications therefore cannot be presented as confirmed exact positions. Walking navigation remains available to support field discovery, but its label and caution make the uncertainty explicit. This conservative presentation rule does not certify any existing record as field-verified.

## Validation status

- Static source review: completed.
- Coordinate trust-gate regression assertions: added; CI passed.
- Fresh GPS route-origin gate: added; requires a valid coordinate, a fix no older than 15 seconds, and reported accuracy no worse than ±35 m. Low-quality fixes keep the requested route pending until a better fix arrives; regression tests added.
- Route-progress accuracy gate: added; GPS fixes worse than ±35 m cannot advance route progress or manoeuvre prompts.
- Map style startup fallback: added and covered by regression tests; archive list remains accessible if the map style fails to load.
- Map app CSS and JavaScript now share the same navigation-release cache-busting version; regression assertions prevent the stylesheet from silently remaining on an older cached release.
- Change inspection: completed.
- Production deployment: not performed; `main` remains untouched.
- Browser interaction test: not performed in this environment.
- Pixel 6 GPS walk test: pending.
- Google Maps hand-off test on Android: pending.
- Live route/arrival test: pending.
- Airplane-mode map and routing test: pending.

## Required next tests

1. Open a record with a field-verified coordinate and confirm both CICAN walking navigation and Google Maps open the same destination coordinate.
2. Open a record with a parent/site/source-derived coordinate and confirm the reference-point warning is visible.
3. Compare raw GPS samples against the smoothed marker while stationary and walking.
4. Walk a short route, deliberately leave it, and verify off-route detection does not trigger on ordinary GPS drift.
5. Confirm arrival handling and verify that no record is marked field-verified merely because the route ended nearby.
6. Test the website with the network disabled. Record separately whether archive JSON, map tiles, route calculation and navigation instructions work.

## Non-negotiable data rules

- Never overwrite the original NIAH/source coordinate with a field photograph coordinate.
- Keep source/site/building coordinates separate from exact object, entrance and navigation-approach coordinates.
- Preserve raw GPS samples and their reported accuracy; smoothing is display-only.
- Never describe a source-derived reference point as field-verified.
- Do not claim offline maps or offline routing until verified in airplane mode.
