import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { performance } from "node:perf_hooks";

const master = JSON.parse(fs.readFileSync("data/objects.json", "utf8"));
const niah = JSON.parse(fs.readFileSync("data/niah-registered-objects.json", "utf8"));
const sources = JSON.parse(fs.readFileSync("data/sources.json", "utf8"));
const visuals = JSON.parse(fs.readFileSync("data/visual-assets.json", "utf8"));
const app = fs.readFileSync("preview/app/app.js", "utf8");

test("complete NIAH registration set is present and unique", () => {
  const refs = niah.map(row => String(row.national_inventory_reference || ""));
  assert.equal(niah.length, 7535, "public NIAH collection must contain the complete four-authority denominator");
  assert.equal(new Set(refs).size, refs.length, "NIAH registration numbers must be unique");
  assert.ok(refs.every(ref => /^\d{8}$/.test(ref)), "every public NIAH reference must be exactly eight digits");
});

test("all NIAH map points have valid coordinates and resolvable source references", () => {
  const sourceIds = new Set(sources.map(source => source.id));
  const invalid = niah.filter(row => {
    const lat = Number(row.latitude), lon = Number(row.longitude);
    return !Number.isFinite(lat) || !Number.isFinite(lon) || lat < 51 || lat > 56 || lon < -11 || lon > -5;
  });
  const missingSources = niah.filter(row => !Array.isArray(row.sources) || !row.sources.some(id => sourceIds.has(id)));
  if (invalid.length) console.log("INVALID_NIAH_COORDINATE_EXAMPLES", JSON.stringify(invalid.slice(0,100).map(row => ({ id: row.id, ref: row.national_inventory_reference, name: row.name, latitude: row.latitude, longitude: row.longitude, itm_e: row.itm_e, itm_n: row.itm_n }))));
  assert.equal(invalid.length, 0, "all NIAH points must have source-derived coordinates within Ireland bounds");
  assert.equal(missingSources.length, 0, "every NIAH point must resolve at least one source record");
  const incorrectlyClassified = niah.filter(row => row.coordinate_status !== "SOURCE_DERIVED" || row.coordinate_source !== "SRC-NIAH-NATIONAL-DATASET");
  assert.equal(incorrectlyClassified.length, 0, "all official NIAH map coordinates must be explicitly marked SOURCE_DERIVED with the national dataset as their source");
});

test("the actual map GeoJSON builder includes the complete master archive, including non-NIAH discoveries", () => {
  assert.match(app, /const DATA_URL="\.\.\/data\/objects\.json"/, "the live map must load the complete master archive");
  const validPointLine = app.split("\n").find(line => line.startsWith("const isValidPoint="));
  const featureLine = app.split("\n").find(line => line.startsWith("function featureCollection("));
  assert.ok(validPointLine, "map's actual isValidPoint helper must exist");
  assert.ok(featureLine, "map's actual featureCollection builder must exist");
  const sandbox = {};
  vm.runInNewContext(validPointLine + "\n" + featureLine + "\nglobalThis.buildFeatureCollection = featureCollection;", sandbox);
  const publicMaster = master.filter(row => row.id !== "DUB-BLD-6106");
  const validMaster = publicMaster.filter(row => row.latitude !== null && row.latitude !== "" && row.longitude !== null && row.longitude !== "" && Number.isFinite(Number(row.latitude)) && Number.isFinite(Number(row.longitude)) && Math.abs(Number(row.latitude)) <= 90 && Math.abs(Number(row.longitude)) <= 180);
  const started = performance.now();
  const geojson = sandbox.buildFeatureCollection(publicMaster);
  const elapsedMs = performance.now() - started;
  const featureIds = new Set(geojson.features.map(feature => feature.properties.id));
  const missingMaster = validMaster.filter(row => !featureIds.has(row.id));
  const publicNiah = niah.filter(row => row.id !== "DUB-BLD-6106");
  const missingNiah = publicNiah.filter(row => !featureIds.has(row.id));
  const bytes = Buffer.byteLength(JSON.stringify(geojson));
  assert.equal(geojson.type, "FeatureCollection");
  assert.equal(missingMaster.length, 0, "every mapped master archive record must reach the actual map GeoJSON");
  assert.equal(missingNiah.length, 0, "every non-excluded NIAH record must remain represented on the map");
  assert.equal(geojson.features.length, validMaster.length, "all and only master records with valid coordinates must become map points");
  assert.ok(geojson.features.length > 7535, "the map must include the additional non-NIAH discoveries, not only the NIAH subset");
  assert.ok(elapsedMs < 5000, "building map GeoJSON for the full archive must remain below five seconds");
  assert.ok(bytes < 20 * 1024 * 1024, "map GeoJSON payload must remain below 20 MB");
  console.log("Map data: " + geojson.features.length + " features, " + bytes + " bytes, built in " + elapsedMs.toFixed(1) + " ms.");
});
test("large-map performance protections remain enabled", () => {
  assert.match(app, /cluster:true,clusterMaxZoom:14,clusterRadius:48/);
  assert.match(app, /\.slice\(0,28\)/, "DOM photo markers must remain capped at 28 visible records");
  assert.match(app, /featureCollection\(state\.filtered\).*setData\(state\.geojson\)/, "search and filters must update the existing map source rather than recreate the map");
});
