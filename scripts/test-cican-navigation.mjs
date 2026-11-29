import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const app = fs.readFileSync(new URL("../preview/app/app.js", import.meta.url), "utf8");
const html = fs.readFileSync(new URL("../preview/app.html", import.meta.url), "utf8");
const css = fs.readFileSync(new URL("../preview/app/app.css", import.meta.url), "utf8");
const sw = fs.readFileSync(new URL("../preview/service-worker.js", import.meta.url), "utf8");
const rootSw = fs.readFileSync(new URL("../service-worker.js", import.meta.url), "utf8");

function encodePolyline6(points) {
  let lastLat = 0, lastLng = 0, output = "";
  const encode = value => {
    let n = value < 0 ? ~(value << 1) : value << 1;
    let chunk = "";
    while (n >= 0x20) { chunk += String.fromCharCode((0x20 | (n & 0x1f)) + 63); n >>= 5; }
    return chunk + String.fromCharCode(n + 63);
  };
  for (const [lng, lat] of points) {
    const nextLat = Math.round(lat * 1e6), nextLng = Math.round(lng * 1e6);
    output += encode(nextLat - lastLat) + encode(nextLng - lastLng);
    lastLat = nextLat; lastLng = nextLng;
  }
  return output;
}

test("GPS controls bind before asynchronous MapLibre fallback and map fallback cannot stall archive startup",()=>{
  const start=app.indexOf("async function start()");
  const end=app.indexOf("\nif(\"serviceWorker\" in navigator",start);
  assert.ok(start>=0&&end>start,"application startup must be present");
  const startup=app.slice(start,end);
  assert.ok(startup.indexOf("bind();")<startup.indexOf("await loadMapLibraryFallback()"),"all map controls, including precise location, must be bound before awaiting the external map library");
  assert.match(app,/function loadMapLibraryFallback\(\).*setTimeout\(\(\)=>finish\(false\),8000\)/);
  assert.match(app,/const \$=id=>document\.getElementById\(id\)/);
  assert.match(app,/\$\("locate-button"\)\.addEventListener\("click",\(\)=>\{toggleLiveLocationTracking\(\);\}\)/);
});

test("archive place details offer CICAN walking navigation and a coordinate-based Google Maps fallback", () => {
  assert.match(app, /WALK THERE WITH CICAN/);
  assert.match(app, /WALK TO REFERENCE POINT/);
  assert.match(app, /requestWalkingNavigation\(id\)/);
  assert.match(app, /OPEN ARCHIVE COORDINATE IN GOOGLE MAPS/);
  assert.match(app, /OPEN REFERENCE POINT IN GOOGLE MAPS/);
  assert.match(app, /google\.com\/maps\/dir\//);
  assert.match(app, /encodeURIComponent\(Number\(r\.latitude\)\+","\+Number\(r\.longitude\)\)/);
  assert.match(app, /This destination is a reference point, not a confirmed exact object position or public entrance/);
  assert.match(app, /function coordinateNavigationTrust\(record\)/);
  assert.match(html, /id="navigation-panel"/);
  assert.match(html, /id="locate-button"/);
  assert.match(app, /new URLSearchParams\(location\.search\)\.get\("destination"\)/);
});;;


test("coordinate trust requires field verification plus an explicit exact-object or public-entrance role", () => {
  const start = app.indexOf("function coordinateNavigationTrust");
  const end = app.indexOf("\n", start);
  assert.ok(start >= 0 && end > start, "coordinate trust helper must be present");
  const context = {};
  vm.createContext(context);
  vm.runInContext(app.slice(start, end), context);
  const trust = record => context.coordinateNavigationTrust(record);
  assert.equal(trust({ coordinate_status: "SOURCE_DERIVED", coordinate_role: "EXACT_OBJECT_POSITION" }).verified, false);
  assert.equal(trust({ coordinate_status: "FIELD_VERIFIED" }).verified, false);
  assert.equal(trust({ coordinate_status: "FIELD_VERIFIED", coordinate_role: "EXACT_OBJECT_POSITION" }).verified, true);
  assert.equal(trust({ coordinate_status: "FIELD_VERIFIED", coordinate_role: "PUBLIC_ENTRANCE" }).verified, true);
  assert.equal(trust({ coordinate_status: "UNKNOWN", coordinate_role: "PUBLIC_ENTRANCE" }).verified, false);
  assert.equal(trust({}).reference, true);
});

test("walking route requests use live GPS origin and archived destination with pedestrian costing", () => {
  assert.match(app, /state\.locationLastFix/);
  assert.match(app, /costing:"pedestrian"/);
  assert.match(app, /VALHALLA_ROUTE_ENDPOINT="https:\/\/valhalla1\.openstreetmap\.de\/route"/);
  assert.match(app, /X-Client-Id/);
  assert.match(app, /shape_format:"polyline6"/);
  assert.match(app, /directions_type:"instructions"/);
});

test("route geometry is drawn on the native map and can be cleared", () => {
  assert.match(app, /addSource\("cican-navigation-route"/);
  assert.match(app, /cican-navigation-route-line/);
  assert.match(app, /setData\(\{type:"FeatureCollection",features:\[\]\}\)/);
  assert.match(app, /fitBounds\(bounds/);
  assert.match(css, /\.navigation-panel/);
  assert.match(css, /#cican-navigation-route-line/);
});

test("Valhalla polyline6 decoder accurately restores route coordinates", () => {
  const start = app.indexOf("function decodeValhallaPolyline6");
  const end = app.indexOf("\nfunction clearNavigationRoute", start);
  assert.ok(start >= 0 && end > start, "polyline decoder must be present");
  const context = {};
  vm.createContext(context);
  vm.runInContext(app.slice(start, end), context);
  const points = [[-6.272746, 53.362256], [-6.2725, 53.3625], [-6.2721, 53.3629]];
  const decoded = context.decodeValhallaPolyline6(encodePolyline6(points));
  assert.equal(decoded.length, points.length);
  for (let i = 0; i < points.length; i++) {
    assert.ok(Math.abs(decoded[i][0] - points[i][0]) < 0.000001);
    assert.ok(Math.abs(decoded[i][1] - points[i][1]) < 0.000001);
  }
});

test("app cache is refreshed for the navigation release", () => {
  assert.match(sw, /cican-dublin-app-v76/);
  assert.match(rootSw, /cican-dublin-root-v34/);
  assert.ok(html.includes("app/app.css?v=gps-location-startup-fix-20261129"));
  assert.ok(html.includes("app/app.js?v=gps-location-startup-fix-20261129"));
});


test("live Valhalla pedestrian routing service returns usable Dublin route geometry", { timeout: 30000 }, async () => {
  const response = await fetch("https://valhalla1.openstreetmap.de/route", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Accept": "application/json", "X-Client-Id": "cican-dublin.github.io" },
    signal: AbortSignal.timeout(25000),
    body: JSON.stringify({
      locations: [
        { lat: 53.3498, lon: -6.2603, type: "break" },
        { lat: 53.3438, lon: -6.2546, type: "break" }
      ],
      costing: "pedestrian",
      units: "kilometers",
      language: "en-IE",
      directions_type: "instructions",
      shape_format: "polyline6",
      id: "cican-dublin-live-smoke-test"
    })
  });
  assert.equal(response.ok, true, "Valhalla HTTP status: " + response.status);
  const data = await response.json();
  assert.ok(data.trip, "Valhalla response must contain a trip: " + JSON.stringify(data).slice(0, 500));
  assert.ok(Array.isArray(data.trip.legs) && data.trip.legs.length > 0, "Valhalla must return at least one route leg");
  assert.ok(typeof data.trip.legs[0].shape === "string" && data.trip.legs[0].shape.length > 10, "Valhalla must return encoded route geometry");
  assert.ok(Number(data.trip.summary?.length) > 0, "Valhalla must return a positive route distance");
  assert.ok(Number(data.trip.summary?.time) > 0, "Valhalla must return a positive route duration");
  assert.ok(Array.isArray(data.trip.legs[0].maneuvers), "Valhalla must return walking instructions");
});


test("walking navigation returns to the full map and uses a compact independent route sheet", () => {
  assert.ok(html.includes('id="navigation-panel" hidden aria-label="CICAN walking navigation"'));
  assert.ok(html.includes('id="hide-cican-navigation"'));
  assert.ok(html.includes('id="clear-cican-route"'));
  assert.ok(html.includes("VIEW ALL WALKING DIRECTIONS"));
  assert.ok(app.includes('closeDetail(false);const navPanel=$("navigation-panel");if(navPanel)navPanel.hidden=false;'));
  assert.ok(app.includes("initNavigationControls()"));
  assert.ok(css.includes("position:absolute;z-index:680"));
  assert.ok(css.includes("max-height:min(42dvh,390px)"));
});

test("live GPS does not pull the map away from the complete walking route", () => {
  assert.ok(app.includes("if(!state.navigationRoute&&state.map&&typeof state.map.setCenter===\"function\""));
});

test("hidden route summary can be reopened from the map", () => {
  assert.ok(html.includes('id="show-cican-navigation"'));
  assert.ok(app.includes('if(show)show.addEventListener("click",()=>{$("navigation-panel").hidden=false;show.hidden=true;})'));
});

test("Stage 2 live navigation calculates route progress, next maneuver and off-route recovery", () => {
  assert.match(app, /function nearestRouteProgress/);
  assert.match(app, /function updateNavigationProgress/);
  assert.match(app, /progress\.distance>55/);
  assert.match(app, /requestWalkingNavigation\(route\.destinationId,\{silent:true\}\)/);
  assert.match(app, /function followNavigationCamera/);
  assert.match(app, /pitch:48/);
  assert.match(app, /followNavigationCamera\(point,heading,speed\)/);
  assert.ok(html.includes('id="navigation-next-turn"'));
  assert.ok(html.includes('id="navigation-next-distance"'));
  assert.ok(html.includes('id="navigation-follow-toggle"'));
  assert.ok(css.includes(".navigation-next-turn"));
});


test("one-tap WALK THERE immediately switches to full-map navigation without a manual panel swipe",()=>{
  assert.match(app,/function activateNavigationMode\(destination\)/);
  assert.match(app,/activateNavigationMode\(destination\);if\(!state\.locationTracking\|\|!state\.locationLastFix\)/);
  assert.match(app,/discovery\.hidden=true/);
  assert.match(app,/if\(nav\)nav\.hidden=false/);
  assert.match(app,/if\(reopen\)reopen\.hidden=true/);
  assert.match(app,/maximumAge:15000,timeout:60000/);
});

test("walking navigation uses shorter camera transitions for faster perceived response",()=>{
  assert.match(app,/pitch:48,duration:180/);
  assert.match(app,/maxZoom:17,duration:280/);
  assert.match(app,/AbortSignal\.timeout\(15000\)/);
});

test("route matching is constrained to plausible forward progress and uses heading as a tie-breaker",()=>{
  const geometryStart=app.indexOf("function routeCumulativeDistances");
  const geometryEnd=app.indexOf("function updateNavigationProgress",geometryStart);
  const distanceStart=app.indexOf("function liveDistanceAndBearing");
  const distanceEnd=app.indexOf("function renderLiveLocationFrame",distanceStart);
  assert.ok(geometryStart>=0&&geometryEnd>geometryStart&&distanceStart>=0&&distanceEnd>distanceStart,"route geometry helpers must be present");
  const context={};
  vm.createContext(context);
  vm.runInContext(app.slice(distanceStart,distanceEnd)+"\n"+app.slice(geometryStart,geometryEnd),context);
  const coordinates=[[-6.2600,53.3500],[-6.2590,53.3500],[-6.2580,53.3500],[-6.2570,53.3500]];
  const cumulative=context.routeCumulativeDistances(coordinates);
  const point={latitude:53.3500,longitude:-6.2585};
  const local=context.nearestRouteProgress(point,coordinates,cumulative,0,{minimumProgressMetres:0,maximumProgressMetres:130,heading:90,speed:2,accuracy:8});
  assert.ok(local.progressMetres<=130,"matcher must not jump far ahead to a later route segment");
  assert.ok(local.distance<3,"the correct local route segment should be matched closely");
  const outside=context.nearestRouteProgress(point,coordinates,cumulative,0,{minimumProgressMetres:0,maximumProgressMetres:20,heading:90,speed:2,accuracy:8});
  assert.equal(outside.distance,Infinity,"segments outside the plausible progress window must not be selected");
});

test("route matching does not regress behind accepted progress",()=>{
  const geometryStart=app.indexOf("function routeCumulativeDistances");
  const geometryEnd=app.indexOf("function updateNavigationProgress",geometryStart);
  const distanceStart=app.indexOf("function liveDistanceAndBearing");
  const distanceEnd=app.indexOf("function renderLiveLocationFrame",distanceStart);
  const context={};
  vm.createContext(context);
  vm.runInContext(app.slice(distanceStart,distanceEnd)+"\n"+app.slice(geometryStart,geometryEnd),context);
  const coordinates=[[-6.2600,53.3500],[-6.2590,53.3500],[-6.2580,53.3500]];
  const cumulative=context.routeCumulativeDistances(coordinates);
  const result=context.nearestRouteProgress({latitude:53.3500,longitude:-6.2598},coordinates,cumulative,0,{minimumProgressMetres:25,maximumProgressMetres:100});
  assert.ok(result.progressMetres>=25-8,"GPS jitter must not pull route progress backwards");
});

test("heading-up navigation uses compass heading, smooths wraparound and respects screen rotation",()=>{
  const start=app.indexOf("function normalizeCompassHeading");
  const end=app.indexOf("function renderHeadingCamera",start);
  assert.ok(start>=0&&end>start,"compass heading helpers must be present");
  const context={window:{screen:{orientation:{angle:90}}}};
  vm.createContext(context);
  vm.runInContext(app.slice(start,end),context);
  assert.equal(context.normalizeCompassHeading({absolute:true,alpha:180}),270);
  assert.equal(context.normalizeCompassHeading({webkitCompassHeading:270}),0);
  assert.equal(context.normalizeCompassHeading({absolute:false,alpha:90}),null);
  assert.ok(context.smoothCompassHeading(359,1)<361&&context.smoothCompassHeading(359,1)>359,"compass smoothing must cross north by the short arc");
});
test("heading-up control requests sensor permission from a user control and leaves GPS route matching separate",()=>{
  assert.ok(html.includes('id="navigation-heading-toggle"'));
  assert.match(app,/DeviceOrientationEvent\.requestPermission\(\)/);
  assert.match(app,/deviceorientationabsolute/);
  assert.match(app,/function renderHeadingCamera/);
  assert.match(app,/updateNavigationProgress\(position\)/);
  assert.match(app,/setHeadingUpEnabled\(false\);state\.navigationRoute=null/);
});

test("GPS stationary gating rejects ordinary jitter and uses a bounded display filter",()=>{
  const start=app.indexOf("function gpsNoiseFloor");
  const end=app.indexOf("function acceptLiveLocationFix",start);
  assert.ok(start>=0&&end>start,"GPS stability helpers must be present");
  const context={};vm.createContext(context);vm.runInContext(app.slice(start,end),context);
  const floor=context.gpsNoiseFloor(20,20);
  assert.ok(floor>=4&&floor<=12);
  assert.equal(context.gpsMovementIsSignificant(5,20,20),false);
  assert.equal(context.gpsShouldHoldPosition(0,false,8,floor,20),true);
  assert.equal(context.gpsShouldHoldPosition(1.5,true,8,floor,20),false);
  assert.ok(context.gpsDisplayAlpha(25)>=0.18&&context.gpsDisplayAlpha(25)<=0.48);
});
test("successive GPS fixes prove movement even when the device omits speed",()=>{
  const start=app.indexOf("function gpsNoiseFloor");
  const end=app.indexOf("function acceptLiveLocationFix",start);
  assert.ok(start>=0&&end>start,"GPS stability helpers must be present");
  const context={};vm.createContext(context);vm.runInContext(app.slice(start,end),context);
  const accuracy=20;
  const floor=context.gpsNoiseFloor(accuracy,accuracy);
  const independentlyMeasuredDistance=16;
  assert.equal(context.gpsMovementIsSignificant(independentlyMeasuredDistance,accuracy,accuracy),true,
    "successive coordinates and timestamps establish meaningful movement");
  assert.equal(context.gpsShouldHoldPosition(0,false,independentlyMeasuredDistance,floor,accuracy,true),false,
    "missing speed must not hold a marker when successive fixes independently establish movement");
  assert.match(app,/gpsShouldHoldPosition\(speed,reportedMoving,anchorMovement\?\.distance,noiseFloor,accuracy,meaningfulMovement\)/,
    "the live fix handler must pass its independent movement decision into the display gate");
});
test("GPS smoothing response is measured in fixes before changing the movement gate",()=>{
  const start=app.indexOf("function gpsDisplayAlpha");
  const end=app.indexOf("function acceptLiveLocationFix",start);
  assert.ok(start>=0&&end>start,"GPS smoothing helper must be present");
  const context={};vm.createContext(context);vm.runInContext(app.slice(start,end),context);
  const alpha=context.gpsDisplayAlpha(20);
  const fixesTo90Percent=Math.log(0.1)/Math.log(1-alpha);
  assert.ok(Math.abs(alpha-0.375)<1e-9);
  assert.ok(Math.abs(fixesTo90Percent-4.899)<0.01,
    "at ±20 m accuracy the existing filter needs about 4.9 fixes for 90% response");
});
test("heading camera no longer restarts eased animations for every compass event",()=>{
  const start=app.indexOf("function smoothCompassHeading");
  const end=app.indexOf("async function setHeadingUpEnabled",start);
  assert.ok(start>=0&&end>start);
  const region=app.slice(start,end);
  assert.match(region,/0\.42/);
  assert.match(region,/requestAnimationFrame\(renderHeadingCamera\)/);
  assert.match(region,/state\.map\.jumpTo\(camera\)/);
  assert.doesNotMatch(region,/easeTo\(/);
  assert.match(app,/if\(state\.navigationHeadingUp\)\{queueHeadingCamera\(\);return;\}/);
});
test("live GPS marker no longer extrapolates noisy fixes ahead of the measured position",()=>{
  assert.doesNotMatch(app,/liveProjectedPoint\(motion\.latitude/);
  assert.match(app,/state\.locationDisplayFix=display/);
  assert.match(app,/gpsShouldHoldPosition\(/);
  assert.match(app,/state\.userMarker\.setLngLat\(point\)/);
});

test("walking route origin requires a fresh GPS fix with reported accuracy of 35 metres or better", () => {
  const start = app.indexOf("function gpsRouteOriginStatus");
  const end = app.indexOf("\nasync function requestWalkingNavigation", start);
  assert.ok(start >= 0 && end > start, "GPS route-origin quality gate must be present");
  const context = {};
  vm.createContext(context);
  vm.runInContext(app.slice(start, end), context);
  const check = (fix, now = 100000) => context.gpsRouteOriginStatus(fix, now);
  assert.equal(check({ latitude: 53.35, longitude: -6.26, accuracy: 8, timestamp: 99000 }), null);
  assert.equal(check({ latitude: 53.35, longitude: -6.26, accuracy: 35, timestamp: 99000 }), null);
  assert.equal(check({ latitude: 53.35, longitude: -6.26, accuracy: 36, timestamp: 99000 }), "GPS_ACCURACY_TOO_LOW");
  assert.equal(check({ latitude: 53.35, longitude: -6.26, accuracy: 8, timestamp: 80000 }), "GPS_FIX_STALE");
  assert.equal(check({ latitude: 53.35, longitude: -6.26, accuracy: 8, timestamp: 106000 }), "GPS_FIX_STALE");
  assert.equal(check({ latitude: 53.35, longitude: -6.26, accuracy: 0, timestamp: 99000 }), "GPS_ACCURACY_TOO_LOW");
  assert.equal(check({ latitude: 93, longitude: -6.26, accuracy: 8, timestamp: 99000 }), "NO_VALID_GPS_FIX");
  assert.match(app, /gpsRouteOriginStatus\(origin\)/);
  assert.match(app, /state\.navigationPendingId&&gpsRouteOriginStatus\(state\.locationLastFix\)===null/);
});

test("live route progress pauses rather than advancing on GPS fixes worse than 35 metres", () => {
  const start = app.indexOf("function updateNavigationProgress");
  const end = app.indexOf("\nfunction normalizeCompassHeading", start);
  assert.ok(start >= 0 && end > start, "route progress handler must be present");
  const handler = app.slice(start, end);
  assert.ok(handler.indexOf("if(accuracy>35)") >= 0, "poor GPS accuracy must be gated");
  assert.ok(handler.indexOf("if(accuracy>35)") < handler.indexOf("nearestRouteProgress("), "accuracy gate must run before route matching");
  assert.match(handler, /WAITING FOR A MORE ACCURATE FIX/);
});

test("MapLibre startup errors show a graceful map fallback and a successful load removes it", () => {
  assert.match(app, /state\.map\.on\("error",event=>\{if\(state\.mapReady\)return;/);
  assert.match(app, /MAP TEMPORARILY UNAVAILABLE/);
  assert.match(app, /ARCHIVE LIST REMAINS AVAILABLE/);
  assert.match(app, /const fallback=\$\("map"\)\?\.querySelector\("\.map-fallback"\);if\(fallback\)fallback\.remove\(\)/);
});

// GPS route-origin and map-startup regression checks are part of the navigation release gate.
