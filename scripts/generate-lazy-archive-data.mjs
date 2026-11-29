import fs from "node:fs";
import path from "node:path";
import { gzipSync } from "node:zlib";

const ROOT = process.cwd();
const OUTPUT = path.join(ROOT, "preview/data");
const SHARD_COUNT = 64;
const niah = JSON.parse(fs.readFileSync(path.join(ROOT, "data/niah-registered-objects.json"), "utf8"));
const sources = JSON.parse(fs.readFileSync(path.join(ROOT, "data/sources.json"), "utf8"));
const visualData = JSON.parse(fs.readFileSync(path.join(ROOT, "data/visual-assets.json"), "utf8"));
const researchData = JSON.parse(fs.readFileSync(path.join(ROOT, "data/research.json"), "utf8"));
if (!Array.isArray(niah) || !Array.isArray(sources) || !Array.isArray(visualData.records) || !Array.isArray(researchData)) {
  throw new Error("Canonical archive inputs have an unexpected structure.");
}
const sourceById = new Map(sources.map(source => [source.id, source]));
const visualById = new Map(visualData.records.map(record => [record.record_id, record]));
const shardFor = value => {
  let hash = 2166136261;
  for (const char of String(value)) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  return (hash >>> 0) % SHARD_COUNT;
};
const validImage = image => image && typeof image.image_url === "string" &&
  /^https:\/\//i.test(image.image_url) && typeof image.source_url === "string" &&
  /^https:\/\//i.test(image.source_url);
const safePhotoPath = value => {
  if (typeof value !== "string") return null;
  const clean = value.trim().replace(/^\.\//, "");
  return clean.startsWith("photos/") && !clean.split("/").some(part => !part || part === "." || part === "..")
    ? "./" + clean : null;
};
const mapPhotoFor = record => {
  const original = [
    ...(Array.isArray(record.original_photo_paths) ? record.original_photo_paths : []),
    record.original_photo
  ].filter(Boolean);
  for (const item of original) {
    const url = safePhotoPath(typeof item === "string" ? item : (item.path || item.src));
    if (url) return {
      image_url: url, source_url: "", attribution: "Photographed by CICAN GEORGE ALIN",
      licence: "Founder original photograph", role: "FOUNDER ORIGINAL"
    };
  }
  const own = visualById.get(record.id);
  const ownPhoto = (own?.reference_images || []).find(validImage);
  if (ownPhoto) return ownPhoto;
  const parent = record.parent_id ? visualById.get(record.parent_id) : null;
  const parentPhoto = (parent?.reference_images || []).find(validImage);
  return parentPhoto ? {
    ...parentPhoto,
    image_role: "STREET_CONTEXT",
    location_note: "Context photograph inherited from the parent archive location. It helps identify the surrounding site but is not a verified photograph of this individual detail."
  } : null;
};
const compactRecord = record => {
  const result = {
    id: record.id,
    name: record.name,
    category: record.category || "",
    district: record.district || "",
    address: record.address || "",
    latitude: record.latitude ?? null,
    longitude: record.longitude ?? null,
    verification_status: record.verification_status || "",
    photography_status: record.photography_status || "",
    historical_period: record.historical_period || "",
    summary: (() => { const value = String(record.historical_description || "Historical research is in progress.").replace(/\s+/g, " ").trim(); return value.length > 230 ? value.slice(0, 227).replace(/\s+\S*$/, "") + "…" : value; })(),
    national_inventory_reference: record.national_inventory_reference || "",
    national_grid_reference: record.national_grid_reference || "",
    feature_type: record.feature_type || "",
    coordinate_status: record.coordinate_status || "",
    coordinate_role: record.coordinate_role || "",
    parent_id: record.parent_id || "",
    original_photo_paths: record.original_photo_paths || [],
    original_photo: record.original_photo || null,
    map_photo: mapPhotoFor(record),
    detail_shard: String(shardFor(record.id)).padStart(2, "0")
  };
  return result;
};
const searchFields = [
  "id", "name", "category", "district", "address", "historical_period",
  "historical_description", "historical_significance", "national_inventory_reference",
  "national_grid_reference", "feature_type", "verification_status", "photography_status",
  "line_art_status", "publication_status", "coordinate_source", "research_notes"
];
const searchEntries = [];
const mapRecords = [];
const recordShards = Array.from({ length: SHARD_COUNT }, () => ({}));
const sourceShards = Array.from({ length: SHARD_COUNT }, () => ({}));
const visualShards = Array.from({ length: SHARD_COUNT }, () => ({}));
const seenRecordIds = new Set();
for (const record of niah) {
  const id = String(record.id || "");
  if (!/^[A-Z0-9-]+$/.test(id)) throw new Error("Unsafe or missing archive ID: " + id);
  if (seenRecordIds.has(id)) throw new Error("Duplicate archive ID: " + id);
  seenRecordIds.add(id);
  const shard = shardFor(id);
  recordShards[shard][id] = record;
  mapRecords.push(compactRecord(record));
  const sourceDetails = (Array.isArray(record.sources) ? record.sources : []).map(sourceId => {
    const source = sourceById.get(sourceId);
    return source ? [source.id, source.name, source.publisher, source.notes, source.specific_reference, source.source_type].join(" ") : sourceId;
  }).join(" ");
  const searchText = [...searchFields.map(field => record[field] ?? ""), sourceDetails]
    .filter(Boolean).join(" ").replace(/\s+/g, " ").trim().toLocaleLowerCase();
  searchEntries.push([id, searchText]);
}
for (const source of sources) {
  if (!source?.id) throw new Error("Source registry contains an item without an ID.");
  sourceShards[shardFor(source.id)][source.id] = source;
}
for (const visual of visualData.records) {
  if (!visual?.record_id) throw new Error("Visual inventory contains an item without a record ID.");
  visualShards[shardFor(visual.record_id)][visual.record_id] = visual;
}
fs.rmSync(path.join(OUTPUT, "record-shards"), { recursive: true, force: true });
fs.rmSync(path.join(OUTPUT, "source-shards"), { recursive: true, force: true });
fs.rmSync(path.join(OUTPUT, "visual-shards"), { recursive: true, force: true });
for (const folder of ["record-shards", "source-shards", "visual-shards"]) fs.mkdirSync(path.join(OUTPUT, folder), { recursive: true });
const writeGzip = (file, value) => {
  const raw = Buffer.from(JSON.stringify(value));
  fs.writeFileSync(file, gzipSync(raw, { level: 9, mtime: 0 }));
  return { raw: raw.length, gzip: fs.statSync(file).size };
};
const indexStats = writeGzip(path.join(OUTPUT, "map-index.json.gz"), {
  schema_version: 1, record_count: mapRecords.length, shard_count: SHARD_COUNT, records: mapRecords
});
const searchStats = writeGzip(path.join(OUTPUT, "search-index.json.gz"), {
  schema_version: 1, records: searchEntries
});
const researchSourceIds = [...new Set(researchData.flatMap(item => item.source_ids || []))];
const researchSources = researchSourceIds.map(id => sourceById.get(id)).filter(Boolean);
const researchSourceStats = writeGzip(path.join(OUTPUT, "research-sources.json.gz"), researchSources);
let recordRaw = 0, recordGzip = 0, sourceRaw = 0, sourceGzip = 0, visualRaw = 0, visualGzip = 0;
for (let i = 0; i < SHARD_COUNT; i++) {
  const name = String(i).padStart(2, "0") + ".json.gz";
  let stats = writeGzip(path.join(OUTPUT, "record-shards", name), recordShards[i]);
  recordRaw += stats.raw; recordGzip += stats.gzip;
  stats = writeGzip(path.join(OUTPUT, "source-shards", name), sourceShards[i]);
  sourceRaw += stats.raw; sourceGzip += stats.gzip;
  stats = writeGzip(path.join(OUTPUT, "visual-shards", name), visualShards[i]);
  visualRaw += stats.raw; visualGzip += stats.gzip;
}
const mb = bytes => (bytes / 1048576).toFixed(2) + " MB";
console.log(JSON.stringify({
  records: mapRecords.length, sources: sources.length, visuals: visualData.records.length,
  shardCount: SHARD_COUNT,
  mapIndex: { raw: mb(indexStats.raw), gzip: mb(indexStats.gzip) },
  lazySearchIndex: { raw: mb(searchStats.raw), gzip: mb(searchStats.gzip) },
  researchSources: { count: researchSources.length, raw: mb(researchSourceStats.raw), gzip: mb(researchSourceStats.gzip) },
  recordShards: { raw: mb(recordRaw), gzip: mb(recordGzip) },
  sourceShards: { raw: mb(sourceRaw), gzip: mb(sourceGzip) },
  visualShards: { raw: mb(visualRaw), gzip: mb(visualGzip) },
  firstVisitArchivePayload: mb(indexStats.gzip),
  originalCanonicalInputsPreserved: true
}, null, 2));
