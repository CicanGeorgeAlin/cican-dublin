# CICAN Dublin — Pixel 6 live acceptance checklist

This checklist must be completed on the actual Android phone. GitHub Actions cannot grant browser location permission or validate the phone's GPS receiver.

## Before testing
- Open the production CICAN Dublin homepage in Chrome over mobile data.
- Confirm Android Location is enabled.
- In Chrome site settings for cicangeorgealin.github.io, allow Location.
- Reload the page after changing permissions.
- Keep the map open and wait for the archive catalogue to finish loading.

## GPS control
- Tap the crosshair / precise-location control once.
- Expected: status changes to WAITING FOR LIVE GPS FIX; Android/Chrome may show a location permission prompt if not already granted.
- Accept permission.
- Expected: a live location marker and coordinate/accuracy readout appear after a fix.
- Walk outdoors for 2–3 minutes and observe whether the marker updates smoothly.
- Tap the control again. Expected: tracking stops, watch is cleared, and the control returns to its start state.

## Permission and failure paths
- Deny location once and tap again. Expected: a clear permission-denied status, no frozen button.
- Re-enable permission in Chrome site settings and reload.
- Repeat with mobile data disabled before opening the site. Expected: archive list can load from cache when previously cached; map tiles and remote routing may be unavailable.
- Restore mobile data and reload. Expected: map tiles recover after network returns; GPS tracking can be restarted.

## Navigation
- Confirm GPS accuracy is shown and weak fixes do not start walking navigation.
- Start a walking route to a known nearby archive location.
- Verify route origin and destination visually before walking.
- Confirm route progress updates, off-route handling and clear-route control.
- Do not use the archive as turn-by-turn guidance if the displayed position or route is visibly wrong.

## Record
Capture the phone model, Android/Chrome versions, permission state, mobile network (4G/5G/Wi-Fi), first-fix wait time, reported accuracy, and screenshots of any error. This physical acceptance remains pending until the founder performs it.
