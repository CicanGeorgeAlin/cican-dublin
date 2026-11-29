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
function recordPoint(record) {
  if (record.latitude === null || record.latitude === undefined || record.latitude === "" ||
      record.longitude === null || record.longitude === undefined || record.longitude === "") return null;
  const lat = Number(record.latitude), lon = Number(record.longitude);
  return pointValid(lat, lon) ? [lon, lat] : null;
}
function haversine(a, b) {
  const rad = Math.PI / 180, R = 6371008.8;
  const p1 = a[1] * rad, p2 = b[1] * rad;
  const dp = (b[1] - a[1]) * rad, dl = (b[0] - a[0]) * rad;
  const h = Math.sin(dp / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
function pointToSegmentDistanceMeters(point, a, b) {
  const latitudeScale = 110574;
  const longitudeScale = 111320 * Math.cos(point[1] * Math.PI / 180);
  const ax = (a[0] - point[0]) * longitudeScale;
  const ay = (a[1] - point[1]) * latitudeScale;
  const bx = (b[0] - point[0]) * longitudeScale;
  const by = (b[1] - point[1]) * latitudeScale;
  const dx = bx - ax, dy = by - ay;
  const lengthSquared = dx * dx + dy * dy;
  const t = lengthSquared === 0 ? 0 : Math.max(0, Math.min(1, -(ax * dx + ay * dy) / lengthSquared));
  return Math.hypot(ax + t * dx, ay + t * dy);
}
function geometryBoundaryDistanceMeters(point, geometry) {
  const polygons = geometry?.type === "Polygon" ? [geometry.coordinates] :
    geometry?.type === "MultiPolygon" ? geometry.coordinates : [];
  let minimum = Infinity;
  for (const rings of polygons) {
    for (const ring of rings) {
      for (let i = 0; i < ring.length - 1; i++) {
        minimum = Math.min(minimum, pointToSegmentDistanceMeters(point, ring[i], ring[i + 1]));
      }
    }
  }
  return Number.isFinite(minimum) ? minimum : null;
}
function pointOnSegment(point, a, b, epsilon = 1e-10) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const lengthSquared = dx * dx + dy * dy;
  if (lengthSquared <= epsilon * epsilon) {
    return Math.hypot(point[0] - a[0], point[1] - a[1]) <= epsilon;
  }
  const cross = (point[1] - a[1]) * dx - (point[0] - a[0]) * dy;
  if (Math.abs(cross) > epsilon) return false;
  const dot = (point[0] - a[0]) * dx + (point[1] - a[1]) * dy;
  return dot >= -epsilon && dot <= lengthSquared + epsilon;
}
function pointInRing(point, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[j], b = ring[i];
    if (pointOnSegment(point, a, b)) return "BOUNDARY";
    const crosses = ((b[1] > point[1]) !== (a[1] > point[1])) &&
      (point[0] < ((a[0] - b[0]) * (point[1] - b[1])) / ((a[1] - b[1]) || Number.EPSILON) + b[0]);
    if (crosses) inside = !inside;
  }
  return inside ? "INSIDE" : "OUTSIDE";
}
function pointInGeometry(point, geometry) {
  if (!geometry) return "OUTSIDE";
  const polygons = geometry.type === "Polygon" ? [geometry.coordinates] :
    geometry.type === "MultiPolygon" ? geometry.coordinates : [];
  let boundary = false;
  for (const rings of polygons) {
    if (!rings.length) continue;
    const outer = pointInRing(point, rings[0]);
    if (outer === "BOUNDARY") { boundary = true; continue; }
    if (outer === "OUTSIDE") continue;
    let inHole = false, onHoleBoundary = false;
    for (const hole of rings.slice(1)) {
      const result = pointInRing(point, hole);
      if (result === "BOUNDARY") onHoleBoundary = true;
      if (result === "INSIDE") inHole = true;
    }
    if (onHoleBoundary) { boundary = true; continue; }
    if (!inHole && outer === "INSIDE") return "INSIDE";
  }
  return boundary ? "BOUNDARY" : "OUTSIDE";
}
function ringAreaCentroid(ring) {
  let twiceArea = 0, x = 0, y = 0;
  for (let i = 0; i < ring.length - 1; i++) {
    const [x0, y0] = ring[i], [x1, y1] = ring[i + 1];
    const cross = x0 * y1 - x1 * y0;
    twiceArea += cross;
    x += (x0 + x1) * cross;
    y += (y0 + y1) * cross;
  }
  if (Math.abs(twiceArea) < 1e-14) return null;
  return { signedArea: twiceArea / 2, centroid: [x / (3 * twiceArea), y / (3 * twiceArea)] };
}
function polygonCentroid(rings) {
  let signedArea = 0, x = 0, y = 0;
  for (const ring of rings) {
    const result = ringAreaCentroid(ring);
    if (!result) continue;
    signedArea += result.signedArea;
    x += result.centroid[0] * result.signedArea;
    y += result.centroid[1] * result.signedArea;
  }
  if (Math.abs(signedArea) < 1e-14) return null;
  return { area: Math.abs(signedArea), centroid: [x / signedArea, y / signedArea] };
}
function geometryCentroid(geometry) {
  const polygons = geometry?.type === "Polygon" ? [geometry.coordinates] :
    geometry?.type === "MultiPolygon" ? geometry.coordinates : [];
  let totalArea = 0, x = 0, y = 0;
  for (const rings of polygons) {
    const result = polygonCentroid(rings);
    if (!result) continue;
    totalArea += result.area;
    x += result.centroid[0] * result.area;
    y += result.centroid[1] * result.area;
  }
  return totalArea > 0 ? [x / totalArea, y / totalArea] : null;
}
async function requestJson(url, formParams = null) {
  const requestOptions = formParams
    ? { method: "POST", headers: { "User-Agent": "CICAN-DUBLIN-Physical-Positioning-Audit/1.2", "Content-Type": "application/x-www-form-urlencoded" }, body: formParams.toString() }
    : { headers: { "User-Agent": "CICAN-DUBLIN-Physical-Positioning-Audit/1.2" } };
  const response = await fetch(url, requestOptions);
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`ArcGIS request failed: HTTP ${response.status} ${response.statusText}; URL=${url.toString()}; BODY=${body.slice(0, 1000)}`);
  }
  const json = await response.json();
  if (json.error) throw new Error(`ArcGIS error: ${JSON.stringify(json.error)}`);
  return json;
}
async function fetchFootprints() {
  const queryUrl = new URL(LAYER + "/query");
  const idsParams = new URLSearchParams({
    where: "REG_NO IS NOT NULL",
    returnIdsOnly: "true",
    returnGeometry: "false",
    f: "json"
  });
  const idsData = await requestJson(queryUrl, idsParams);
  const ids = idsData.objectIds || [];
  if (!ids.length) throw new Error("The official footprint layer returned no registration-linked object IDs; refusing to publish an empty audit.");
  const features = [];
  for (let i = 0; i < ids.length; i += PAGE_SIZE) {
    const params = new URLSearchParams({
      objectIds: ids.slice(i, i + PAGE_SIZE).join(","),
      outFields: "OBJECTID,REG_NO,County,NAME,NUMBER_,STREET1,STREET2,TOWN,Shape__Area,Shape__Length",
      returnGeometry: "true",
      outSR: "4326",
      f: "geojson"
    });
    const data = await requestJson(queryUrl, params);
    if (!Array.isArray(data.features)) throw new Error("Footprint response did not contain a GeoJSON feature array.");
    features.push(...data.features);
  }
  return { ids, features };
}
function originalNiahType(record) {
  if (record.original_type || record.niah_original_type) return String(record.original_type || record.niah_original_type).trim();
  const notes = String(record.research_notes || "");
  const match = notes.match(/NIAH original type:\s*([^.;]+)/i);
  return match ? match[1].trim() : null;
}
function footprintApplicability(record) {
  const type = originalNiahType(record) || "";
  const name = String(record.name || record.title || "");
  const category = String(record.category || "");
  const text = `${type} ${name} ${category}`.toLowerCase();
  if (/lodge/.test(text) && /gates|railings|walls/.test(text)) {
    return "COMPLEX_SITE_FOOTPRINT_REVIEW_ONLY";
  }
  if (/\b(bridge|milestone|wall|walls|gates|railing|railings|boundary stone|plaque|pavement light|bench mark|benchmark|street furniture)\b/.test(text)) {
    return "NON_BUILDING_FEATURE_FOOTPRINT_NOT_APPLICABLE";
  }
  if (/demesne|designed landscape|landscape complex|gunpowder mills|industrial complex|estate grounds|walled garden/.test(text)) {
    return "COMPLEX_SITE_FOOTPRINT_REVIEW_ONLY";
  }
  if (/church|house|tower|windmill|mill|castle|station|school|building|cottage|hotel|barracks|lighthouse|chapel|hall|store|warehouse|lodge/.test(text)) {
    return "BUILDING_FOOTPRINT_COMPARISON_RELEVANT";
  }
  return "MANUAL_ASSET_FORM_REVIEW";
}
function footprintSummary(features, record) {
  const point = recordPoint(record);
  const originalType = originalNiahType(record);
  const applicability = footprintApplicability(record);
  const checks = features.map(feature => {
    const centroid = geometryCentroid(feature.geometry);
    const relation = point ? pointInGeometry(point, feature.geometry) : null;
    const boundaryDistance = point ? geometryBoundaryDistanceMeters(point, feature.geometry) : null;
    return {
      object_id: feature.properties?.OBJECTID ?? null,
      name: feature.properties?.NAME ?? null,
      address: [feature.properties?.NUMBER_, feature.properties?.STREET1, feature.properties?.STREET2, feature.properties?.TOWN].filter(Boolean).join(", "),
      county_attribute: feature.properties?.County ?? null,
      point_polygon_relation: relation,
      point_to_polygon_boundary_distance_m_review_only: boundaryDistance !== null ? Math.round(boundaryDistance * 10) / 10 : null,
      centroid_distance_m_review_only: point && centroid ? Math.round(haversine(point, centroid) * 10) / 10 : null,
      centroid_wgs84_review_only: centroid ? { latitude: centroid[1], longitude: centroid[0] } : null
    };
  });
  const relations = checks.map(row => row.point_polygon_relation);
  const minDistance = checks.map(row => row.centroid_distance_m_review_only).filter(Number.isFinite);
  const minBoundaryDistance = checks.map(row => row.point_to_polygon_boundary_distance_m_review_only).filter(Number.isFinite);
  let status = "MISSING_CATALOGUE_POINT";
  if (point) {
    if (relations.includes("INSIDE")) status = "POINT_WITHIN_OFFICIAL_FOOTPRINT";
    else if (relations.includes("BOUNDARY")) status = "POINT_ON_FOOTPRINT_BOUNDARY_REVIEW_REQUIRED";
    else status = "POINT_OUTSIDE_ALL_MATCHED_FOOTPRINTS_REVIEW_REQUIRED";
  }
  return {
    registration_number: cleanRegistration(record.national_inventory_reference),
    archive_id: record.archive_id ?? record.id ?? null,
    catalogue_title: record.name ?? record.title ?? null,
    catalogue_original_niah_type: originalType,
    footprint_comparison_applicability: applicability,
    catalogue_address: record.address ?? null,
    coordinate_status: record.coordinate_status ?? "UNSPECIFIED",
    coordinate_accuracy_m: record.coordinate_accuracy_m ?? null,
    current_catalogue_point: point ? { latitude: point[1], longitude: point[0] } : null,
    matched_footprint_count: features.length,
    matched_footprints: checks,
    nearest_footprint_centroid_distance_m_review_only: minDistance.length ? Math.min(...minDistance) : null,
    nearest_footprint_boundary_distance_m_review_only: minBoundaryDistance.length ? Math.min(...minBoundaryDistance) : null,
    positioning_status: status,
    review_priority: applicability === "NON_BUILDING_FEATURE_FOOTPRINT_NOT_APPLICABLE" ? "ASSET_FORM_REVIEW_FIRST"
      : applicability === "COMPLEX_SITE_FOOTPRINT_REVIEW_ONLY" ? "COMPLEX_SITE_REVIEW"
      : status === "POINT_OUTSIDE_ALL_MATCHED_FOOTPRINTS_REVIEW_REQUIRED"
        ? (minBoundaryDistance.length && Math.min(...minBoundaryDistance) >= 500 ? "HIGH_DISTANCE_REVIEW" :
           minBoundaryDistance.length && Math.min(...minBoundaryDistance) >= 100 ? "ELEVATED_DISTANCE_REVIEW" :
           minBoundaryDistance.length && Math.min(...minBoundaryDistance) >= 25 ? "MODERATE_DISTANCE_REVIEW" : "NEAR_BOUNDARY_REVIEW")
        : status === "POINT_ON_FOOTPRINT_BOUNDARY_REVIEW_REQUIRED" ? "BOUNDARY_CONTACT_REVIEW" : "NO_DISTANCE_PRIORITY",
    action: applicability === "NON_BUILDING_FEATURE_FOOTPRINT_NOT_APPLICABLE"
      ? "This asset form is not reliably tested by a building-footprint polygon. Use feature-specific evidence such as bridge, wall, milestone, plaque or field-survey mapping; do not infer a coordinate correction from this polygon comparison."
      : applicability === "COMPLEX_SITE_FOOTPRINT_REVIEW_ONLY"
        ? "Treat the registration as a complex site or landscape. A single building footprint may represent only one component; compare the whole site boundary and individual components before judging the point."
        : status === "POINT_WITHIN_OFFICIAL_FOOTPRINT"
          ? "Building-level polygon corroboration only. Do not label the entrance, access point or any micro-feature exact without separate evidence."
          : status === "MISSING_CATALOGUE_POINT"
            ? "Investigate the missing source coordinate and seek an independent defensible location; do not infer a pin."
            : status === "POINT_ON_FOOTPRINT_BOUNDARY_REVIEW_REQUIRED"
              ? "Treat boundary contact as ambiguous; inspect source precision, polygon topology and imagery before deciding."
              : "Review the official record, all matched structures, site layout and imagery. Do not move the production pin automatically."
  };
}

if (process.argv.includes("--self-test")) {
  const assert = await import("node:assert/strict");
  const square = { type: "Polygon", coordinates: [[[0,0],[2,0],[2,2],[0,2],[0,0]]] };
  const squareWithHole = { type: "Polygon", coordinates: [
    [[0,0],[4,0],[4,4],[0,4],[0,0]],
    [[1,1],[1,3],[3,3],[3,1],[1,1]]
  ] };
  const multi = { type: "MultiPolygon", coordinates: [
    [[[0,0],[2,0],[2,2],[0,2],[0,0]]],
    [[[10,0],[11,0],[11,1],[10,1],[10,0]]]
  ] };
  assert.equal(footprintApplicability({ name: "Murray's Bridge", research_notes: "NIAH original type: Bridge." }), "NON_BUILDING_FEATURE_FOOTPRINT_NOT_APPLICABLE");
  assert.equal(footprintApplicability({ name: "Church of the Assumption", research_notes: "NIAH original type: Church." }), "BUILDING_FOOTPRINT_COMPARISON_RELEVANT");
  assert.equal(footprintApplicability({ name: "Seafield House", research_notes: "NIAH original type: Demesne walls." }), "NON_BUILDING_FEATURE_FOOTPRINT_NOT_APPLICABLE");
  assert.equal(footprintApplicability({ name: "Knockmaroon House gate lodge", research_notes: "NIAH original type: Gate lodge." }), "BUILDING_FOOTPRINT_COMPARISON_RELEVANT");
  assert.equal(footprintApplicability({ name: "Front Lodge and Entrance Gates", research_notes: "NIAH original type: Gates/railings/walls." }), "COMPLEX_SITE_FOOTPRINT_REVIEW_ONLY");
  assert.equal(cleanRegistration("1234567"), "01234567");
  assert.equal(recordPoint({ latitude: null, longitude: 0 }), null);
  assert.deepEqual(recordPoint({ latitude: 53.35, longitude: -6.26 }), [-6.26, 53.35]);
  assert.equal(pointInGeometry([1,0.5], square), "INSIDE");
  assert.equal(pointInGeometry([3,1], square), "OUTSIDE");
  assert.equal(pointInGeometry([0,1], square), "BOUNDARY");
  assert.equal(pointInGeometry([0.5,0.5], squareWithHole), "INSIDE");
  assert.equal(pointInGeometry([2,2], squareWithHole), "OUTSIDE");
  assert.equal(pointInGeometry([1,2], squareWithHole), "BOUNDARY");
  assert.equal(pointInGeometry([1,1], multi), "INSIDE");
  assert.equal(pointInGeometry([10.5,0.5], multi), "INSIDE");
  assert.equal(pointInGeometry([5,5], multi), "OUTSIDE");
  const centroid = geometryCentroid(multi);
  assert.ok(Math.abs(centroid[0] - 2.9) < 1e-8, "multipolygon centroid must be area-weighted");
  assert.ok(Math.abs(centroid[1] - 0.9) < 1e-8, "multipolygon centroid must be area-weighted");
  console.log("Physical positioning geometry self-tests passed.");
  process.exit(0);
}

const catalogue = JSON.parse(await fs.readFile(CATALOGUE, "utf8"));
if (!Array.isArray(catalogue)) throw new Error("Public NIAH catalogue is not an array.");
const registrationsByRecord = catalogue.map(record => cleanRegistration(record.national_inventory_reference));
const registrations = [...new Set(registrationsByRecord.filter(Boolean))];
const { ids, features } = await fetchFootprints();
const grouped = new Map();
for (const feature of features) {
  const reg = cleanRegistration(feature.properties?.REG_NO);
  if (!reg || !registrations.includes(reg)) continue;
  if (!grouped.has(reg)) grouped.set(reg, []);
  grouped.get(reg).push(feature);
}
const records = catalogue.map((record, index) => {
  const reg = registrationsByRecord[index];
  const matches = reg ? grouped.get(reg) || [] : [];
  if (!matches.length) {
    return {
      registration_number: reg,
      archive_id: record.archive_id ?? record.id ?? null,
      catalogue_title: record.name ?? record.title ?? null,
      catalogue_original_niah_type: originalNiahType(record),
      footprint_comparison_applicability: footprintApplicability(record),
      catalogue_address: record.address ?? null,
      coordinate_status: record.coordinate_status ?? "UNSPECIFIED",
      coordinate_accuracy_m: record.coordinate_accuracy_m ?? null,
      current_catalogue_point: recordPoint(record) ? { latitude: recordPoint(record)[1], longitude: recordPoint(record)[0] } : null,
      matched_footprint_count: 0,
      matched_footprints: [],
      nearest_footprint_centroid_distance_m_review_only: null,
      nearest_footprint_boundary_distance_m_review_only: null,
      positioning_status: recordPoint(record) ? "NO_FOOTPRINT_MATCH" : "MISSING_POINT_AND_NO_FOOTPRINT",
      review_priority: "NO_MATCH_IN_FOOTPRINT_LAYER",
      action: "No matched building polygon is not proof of a bad coordinate. Determine whether this is a non-building asset, missing footprint, missing registration or source-coverage gap; verify through independent evidence."
    };
  }
  return footprintSummary(matches, record);
});
const statuses = records.reduce((acc, row) => (acc[row.positioning_status] = (acc[row.positioning_status] || 0) + 1, acc), {});
const footprintApplicabilityCounts = records.reduce((acc, row) => {
  const key = row.footprint_comparison_applicability || "MANUAL_ASSET_FORM_REVIEW";
  acc[key] = (acc[key] || 0) + 1;
  return acc;
}, {});
const multiFootprintRegistrations = [...grouped.entries()].filter(([, rows]) => rows.length > 1)
  .map(([registration_number, rows]) => ({ registration_number, footprint_count: rows.length }));
const sourceFootprintFeatureCountByCounty = features.reduce((acc, feature) => {
  const county = feature.properties?.County || "UNSPECIFIED";
  acc[county] = (acc[county] || 0) + 1;
  return acc;
}, {});
const catalogueRecordCountByRegistrationPrefix = records.reduce((acc, row) => {
  const prefix = row.registration_number?.slice(0, 3) || "NO_REGISTRATION";
  acc[prefix] = (acc[prefix] || 0) + 1;
  return acc;
}, {});
const matchedRecordCountByRegistrationPrefix = records.filter(row => row.matched_footprint_count > 0).reduce((acc, row) => {
  const prefix = row.registration_number?.slice(0, 3) || "NO_REGISTRATION";
  acc[prefix] = (acc[prefix] || 0) + 1;
  return acc;
}, {});
const outsideFootprintReviewQueue = records.filter(row => row.positioning_status === "POINT_OUTSIDE_ALL_MATCHED_FOOTPRINTS_REVIEW_REQUIRED")
  .sort((a, b) => (b.nearest_footprint_boundary_distance_m_review_only ?? -1) - (a.nearest_footprint_boundary_distance_m_review_only ?? -1))
  .map(row => ({
    registration_number: row.registration_number,
    archive_id: row.archive_id,
    title: row.catalogue_title,
    address: row.catalogue_address,
    catalogue_original_niah_type: row.catalogue_original_niah_type,
    footprint_comparison_applicability: row.footprint_comparison_applicability,
    review_priority: row.review_priority,
    nearest_footprint_boundary_distance_m_review_only: row.nearest_footprint_boundary_distance_m_review_only,
    nearest_footprint_centroid_distance_m_review_only: row.nearest_footprint_centroid_distance_m_review_only,
    matched_footprints: row.matched_footprints.map(f => ({ name: f.name, county: f.county_attribute, object_id: f.object_id }))
  }));
const boundaryContactReviewQueue = records.filter(row => row.positioning_status === "POINT_ON_FOOTPRINT_BOUNDARY_REVIEW_REQUIRED")
  .map(row => ({ registration_number: row.registration_number, archive_id: row.archive_id, title: row.catalogue_title, address: row.catalogue_address }));
const representedRegistrations = new Set(records.map(row => row.registration_number).filter(Boolean));
const missingRegistrations = registrations.filter(reg => !representedRegistrations.has(reg));
if (records.length !== catalogue.length) throw new Error("Audit must produce exactly one positioning row per catalogue record.");
if (missingRegistrations.length) throw new Error(`Audit omitted ${missingRegistrations.length} catalogue registrations.`);
const report = {
  audit_title: "CICAN Dublin — official NIAH building-footprint positioning audit",
  audit_version: "1.3",
  audited_at: new Date().toISOString(),
  source: {
    title: "NIAH Building Footprints",
    service_url: LAYER,
    source_registration_field: "REG_NO",
    source_registration_field_type: "esriFieldTypeDouble",
    source_geometry: "Polygon / MultiPolygon",
    source_spatial_reference: "EPSG:2157; query output transformed to EPSG:4326 for comparison",
    source_retrieval: "Official ArcGIS Feature Service queried using POST form requests for all non-null registration object IDs, retrieved in object-ID batches, then matched locally against the catalogue.",
    source_note: "Multiple polygons for one registration may represent multiple buildings on one registered site. They are grouped as one site-level audit outcome, not incorrectly labelled as duplicate registrations."
  },
  catalogue_record_count: catalogue.length,
  unique_catalogue_registration_count: registrations.length,
  official_footprint_object_count_retrieved: ids.length,
  retrieved_footprint_feature_count: features.length,
  registrations_with_at_least_one_footprint: grouped.size,
  registrations_without_a_footprint: registrations.filter(reg => !grouped.has(reg)).length,
  registrations_with_multiple_footprints: multiFootprintRegistrations.length,
  multi_footprint_registrations: multiFootprintRegistrations,
  source_footprint_feature_count_by_county: sourceFootprintFeatureCountByCounty,
  catalogue_record_count_by_registration_prefix: catalogueRecordCountByRegistrationPrefix,
  matched_record_count_by_registration_prefix: matchedRecordCountByRegistrationPrefix,
  outside_footprint_review_queue_count: outsideFootprintReviewQueue.length,
  outside_footprint_review_queue: outsideFootprintReviewQueue,
  boundary_contact_review_queue_count: boundaryContactReviewQueue.length,
  boundary_contact_review_queue: boundaryContactReviewQueue,
  audit_row_count: records.length,
  positioning_status_counts: statuses,
  footprint_comparison_applicability_counts: footprintApplicabilityCounts,
  limitations: [
    "Exactly one outcome row is generated for every catalogue record; the audit does not claim that every point is physically exact.",
    "A point inside any matched polygon supports only building/site-level alignment, not an entrance, doorway, plaque, pavement feature or other micro-feature position.",
    "Asset-form applicability is a screening classification derived from the catalogue's NIAH original type/name; it is not a final expert classification. Non-building and complex-site records require feature-specific review rather than automatic building-footprint conclusions.",
    "Multiple polygons can be legitimate components of one registered site and are evaluated together.",
    "Records without a building polygon may be non-building assets, non-footprint structures, unmapped buildings or registration/data mismatches.",
    "No production coordinates are changed by this audit.",
    "Centroid distances are calculated from WGS84 polygon geometry and are approximate review aids, not surveyed distances or replacement coordinates.",
    "Point-to-boundary distances use a local planar approximation at each catalogue point; they are triage aids, not survey-grade measurements or proof of a coordinate error.",
    "The footprint layer's county distribution is reported separately so absent coverage is not mistaken for a catalogue coordinate failure.",
    "Founder GPS verification and current on-site condition remain separate evidence requirements."
  ],
  records
};
await fs.mkdir(path.dirname(OUTPUT), { recursive: true });
await fs.writeFile(OUTPUT, JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify({
  output: path.relative(ROOT, OUTPUT),
  catalogueRecords: catalogue.length,
  uniqueCatalogueRegistrations: registrations.length,
  retrievedFootprints: features.length,
  registrationsWithFootprints: report.registrations_with_at_least_one_footprint,
  registrationsWithoutFootprints: report.registrations_without_a_footprint,
  registrationsWithMultipleFootprints: multiFootprintRegistrations.length,
  positioningStatusCounts: statuses,
  auditRows: records.length
}, null, 2));
