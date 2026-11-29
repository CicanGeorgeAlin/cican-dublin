import fs from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();
const CATALOGUE = path.join(ROOT, "data/niah-registered-objects.json");
const OUTPUT = path.join(ROOT, "audit/niah-footprint-positioning-audit.json");
const LAYER = "https://services-eu1.arcgis.com/v5dOXTEOb7ZHdNyQ/ArcGIS/rest/services/NIAH_Building_Footprints/FeatureServer/0";
const PAGE_SIZE = 500;

function cleanRegistration(value) {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? String(Math.trunc(n)).padStart(8, "0") : String(value).trim();
}
function pointValid(lat, lon) {
  return Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180;
}
function haversine(a, b) {
  const rad = Math.PI / 180, R = 6371008.8;
  const p1 = a[1] * rad, p2 = b[1] * rad;
  const dp = (b[1] - a[1]) * rad, dl = (b[0] - a[0]) * rad;
  const h = Math.sin(dp / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
function pointInRing(point, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    const crosses = ((yi > point[1]) !== (yj > point[1])) &&
      (point[0] < ((xj - xi) * (point[1] - yi)) / ((yj - yi) || Number.EPSILON) + xi);
    if (crosses) inside = !inside;
  }
  return inside;
}
function pointInGeometry(point, geometry) {
  if (!geometry) return false;
  const polygons = geometry.type === "Polygon" ? [geometry.coordinates] :
    geometry.type === "MultiPolygon" ? geometry.coordinates : [];
  return polygons.some(rings => rings.length > 0 && pointInRing(point, rings[0]) &&
    !rings.slice(1).some(hole => pointInRing(point, hole)));
}
function polygonCentroid(ring) {
  let twiceArea = 0, x = 0, y = 0;
  for (let i = 0; i < ring.length - 1; i++) {
    const [x0, y0] = ring[i], [x1, y1] = ring[i + 1];
    const cross = x0 * y1 - x1 * y0;
    twiceArea += cross; x += (x0 + x1) * cross; y += (y0 + y1) * cross;
  }
  if (Math.abs(twiceArea) < 1e-14) {
    const points = ring.slice(0, -1);
    return points.reduce((a, p) => [a[0] + p[0] / points.length, a[1] + p[1] / points.length], [0, 0]);
  }
  return [x / (3 * twiceArea), y / (3 * twiceArea)];
}
function geometryCentroid(geometry) {
  const polygons = geometry?.type === "Polygon" ? [geometry.coordinates] :
    geometry?.type === "MultiPolygon" ? geometry.coordinates : [];
  const centroids = polygons.filter(p => p[0]?.length >= 4).map(p => polygonCentroid(p[0]));
  if (!centroids.length) return null;
  return [centroids.reduce((s, p) => s + p[0], 0) / centroids.length,
    centroids.reduce((s, p) => s + p[1], 0) / centroids.length];
}
async function requestJson(url) {
  const response = await fetch(url, { headers: { "User-Agent": "CICAN-DUBLIN-Physical-Positioning-Audit/1.0" } });
  if (!response.ok) throw new Error(`ArcGIS request failed: HTTP ${response.status} ${response.statusText}`);
  const json = await response.json();
  if (json.error) throw new Error(`ArcGIS error: ${JSON.stringify(json.error)}`);
  return json;
}
async function fetchFootprints() {
  const idsUrl = new URL(LAYER + "/query");
  idsUrl.search = new URLSearchParams({
    where: "County = 'Dublin' AND REG_NO IS NOT NULL",
    returnIdsOnly: "true",
    returnGeometry: "false",
    f: "json"
  });
  const idsData = await requestJson(idsUrl);
  const ids = idsData.objectIds || [];
  if (!ids.length) throw new Error("The official footprint layer returned no Dublin object IDs; refusing to publish an empty audit.");
  const features = [];
  for (let i = 0; i < ids.length; i += PAGE_SIZE) {
    const url = new URL(LAYER + "/query");
    url.search = new URLSearchParams({
      objectIds: ids.slice(i, i + PAGE_SIZE).join(","),
      outFields: "OBJECTID,REG_NO,County,NAME,NUMBER_,STREET1,STREET2,TOWN,Shape__Area,Shape__Length",
      returnGeometry: "true",
      outSR: "4326",
      f: "geojson"
    });
    const data = await requestJson(url);
    if (!Array.isArray(data.features)) throw new Error("Footprint response did not contain a GeoJSON feature array.");
    features.push(...data.features);
  }
  return { ids, features };
}
function recordPoint(record) {
  const lat = Number(record.latitude), lon = Number(record.longitude);
  return pointValid(lat, lon) ? [lon, lat] : null;
}
function footprintSummary(feature, record) {
  const geometry = feature.geometry;
  const point = recordPoint(record);
  const centroid = geometryCentroid(geometry);
  const inside = point ? pointInGeometry(point, geometry) : false;
  const centroidDistance = point && centroid ? haversine(point, centroid) : null;
  return {
    registration_number: cleanRegistration(feature.properties?.REG_NO),
    footprint_object_id: feature.properties?.OBJECTID ?? null,
    footprint_name: feature.properties?.NAME ?? null,
    footprint_address: [feature.properties?.NUMBER_, feature.properties?.STREET1, feature.properties?.STREET2, feature.properties?.TOWN].filter(Boolean).join(", "),
    current_catalogue_point: point ? { latitude: point[1], longitude: point[0] } : null,
    footprint_centroid_wgs84: centroid ? { latitude: centroid[1], longitude: centroid[0] } : null,
    current_point_inside_footprint: point ? inside : null,
    distance_from_catalogue_point_to_footprint_centroid_m: point && centroid ? Math.round(centroidDistance * 10) / 10 : null,
    positioning_status: !point ? "MISSING_CATALOGUE_POINT" : inside ? "POINT_WITHIN_OFFICIAL_FOOTPRINT" : "POINT_OUTSIDE_OFFICIAL_FOOTPRINT_REVIEW_REQUIRED",
    action: inside
      ? "Retain the source point provisionally; footprint confirms it falls within the mapped building outline, but does not prove a doorway or micro-feature position."
      : "Do not move the production pin automatically. Inspect the official record, footprint geometry, imagery and field evidence before proposing a correction."
  };
}

const catalogue = JSON.parse(await fs.readFile(CATALOGUE, "utf8"));
if (!Array.isArray(catalogue)) throw new Error("Public NIAH catalogue is not an array.");
const byReg = new Map();
for (const record of catalogue) {
  const reg = cleanRegistration(record.national_inventory_reference);
  if (!reg) continue;
  if (!byReg.has(reg)) byReg.set(reg, []);
  byReg.get(reg).push(record);
}
const { ids, features } = await fetchFootprints();
const grouped = new Map();
for (const feature of features) {
  const reg = cleanRegistration(feature.properties?.REG_NO);
  if (!reg) continue;
  if (!grouped.has(reg)) grouped.set(reg, []);
  grouped.get(reg).push(feature);
}
const matches = [], duplicateFootprintRegistrations = [], catalogueRegistrationsWithoutFootprints = [];
let matchedCatalogueRecords = 0;
for (const [reg, records] of byReg) {
  const footprints = grouped.get(reg) || [];
  if (!footprints.length) {
    catalogueRegistrationsWithoutFootprints.push(reg);
    continue;
  }
  if (footprints.length > 1) duplicateFootprintRegistrations.push({ registration_number: reg, footprint_count: footprints.length });
  for (const record of records) {
    for (const feature of footprints) {
      matches.push(footprintSummary(feature, record));
      matchedCatalogueRecords++;
    }
  }
}
const statuses = matches.reduce((acc, row) => (acc[row.positioning_status] = (acc[row.positioning_status] || 0) + 1, acc), {});
const report = {
  audit_title: "CICAN Dublin — official NIAH building-footprint positioning audit",
  audited_at: new Date().toISOString(),
  source: {
    title: "NIAH Building Footprints",
    service_url: LAYER,
    source_registration_field: "REG_NO",
    source_geometry: "Polygon / MultiPolygon",
    source_spatial_reference: "EPSG:2157; query output transformed to EPSG:4326 for comparison",
    source_retrieval: "Official ArcGIS Feature Service queried live by Dublin county attribute and object-ID batches",
    source_note: "A building footprint is a stronger building-level spatial reference than a point centroid. It does not locate a specific entrance, plaque, pavement feature or other micro-detail."
  },
  catalogue_record_count: catalogue.length,
  unique_catalogue_registration_count: byReg.size,
  official_dublin_footprint_object_count: ids.length,
  retrieved_footprint_feature_count: features.length,
  matched_catalogue_record_footprint_pairs: matchedCatalogueRecords,
  unique_catalogue_registrations_with_footprints: [...grouped.keys()].filter(reg => byReg.has(reg)).length,
  catalogue_registrations_without_footprints: catalogueRegistrationsWithoutFootprints.length,
  duplicate_footprint_registration_count: duplicateFootprintRegistrations.length,
  positioning_status_counts: statuses,
  limitations: [
    "The audit compares each existing catalogue point with the official building-footprint polygon; it does not claim that a point inside a footprint identifies the exact entrance or a micro-feature.",
    "Records without a building polygon may be non-building assets, non-footprint structures, unmapped buildings or registration/data mismatches; each needs a separate review.",
    "No production coordinates are changed by this audit.",
    "NIAH documentation describes legacy point centroids as digitised relative to OSI 6-inch mapping; positional precision is not guaranteed by the presence of decimal places.",
    "Founder GPS verification and current on-site condition remain separate evidence requirements."
  ],
  duplicate_footprint_registrations: duplicateFootprintRegistrations,
  catalogue_registrations_without_footprints: catalogueRegistrationsWithoutFootprints,
  records: matches
};
await fs.mkdir(path.dirname(OUTPUT), { recursive: true });
await fs.writeFile(OUTPUT, JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify({
  output: path.relative(ROOT, OUTPUT),
  officialDublinFootprintObjects: ids.length,
  retrievedFootprints: features.length,
  uniqueCatalogueRegistrationsWithFootprints: report.unique_catalogue_registrations_with_footprints,
  catalogueRegistrationsWithoutFootprints: catalogueRegistrationsWithoutFootprints.length,
  duplicateFootprintRegistrations: duplicateFootprintRegistrations.length,
  positioningStatusCounts: statuses
}, null, 2));
