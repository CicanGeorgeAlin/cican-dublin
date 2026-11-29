import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { gunzipSync } from "node:zlib";
import vm from "node:vm";

const root = process.cwd();
const read = file => JSON.parse(gunzipSync(fs.readFileSync(path.join(root, file))).toString("utf8"));
const shardFor = value => {
  let hash = 2166136261;
  for (const char of String(value)) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  return (hash >>> 0) % 64;
};
const shardName = id => String(shardFor(id)).padStart(2, "0") + ".json.gz";
const niah = JSON.parse(fs.readFileSync("data/niah-registered-objects.json", "utf8"));
const sources = JSON.parse(fs.readFileSync("data/sources.json", "utf8"));
const visuals = JSON.parse(fs.readFileSync("data/visual-assets.json", "utf8"));
const researchItems = JSON.parse(fs.readFileSync("data/research.json", "utf8"));
const index = read("preview/data/map-index.json.gz");
const search = read("preview/data/search-index.json.gz");
const recordCache = new Map(), sourceCache = new Map(), visualCache = new Map();
const load = (cache, folder, id) => {
  const name = shardName(id);
  if (!cache.has(name)) cache.set(name, read("preview/data/" + folder + "/" + name));
  return cache.get(name);
};

test("compact map index covers every canonical NIAH record exactly once", () => {
  assert.equal(index.schema_version, 1);
  assert.equal(index.record_count, niah.length);
  assert.equal(index.records.length, niah.length);
  const ids = index.records.map(record => record.id);
  assert.equal(new Set(ids).size, ids.length);
  const canonicalById = new Map(niah.map(record => [record.id, record]));
  for (const item of index.records) {
    const full = canonicalById.get(item.id);
    assert.ok(full, "index ID must exist in canonical archive: " + item.id);
    for (const field of ["name", "category", "district", "address", "latitude", "longitude", "verification_status", "photography_status", "historical_period", "national_inventory_reference", "coordinate_status", "coordinate_role", "parent_id"]) {
      const expected = field === "parent_id" ? (full[field] || "") : (field === "category" || field === "district" || field === "address" || field === "verification_status" || field === "photography_status" || field === "historical_period" || field === "national_inventory_reference" || field === "coordinate_status" || field === "coordinate_role" ? (full[field] || "") : (full[field] ?? null));
      assert.equal(item[field], expected, "map index must preserve " + field + " for " + item.id);
    }
    assert.equal(item.detail_shard, String(shardFor(item.id)).padStart(2, "0"));
    const description = String(full.historical_description || "Historical research is in progress.").replace(/\s+/g, " ").trim();
    const expectedSummary = description.length > 230 ? description.slice(0, 227).replace(/\s+\S*$/, "") + "…" : description;
    assert.equal(item.summary, expectedSummary, "map card summary must be preserved in compact form for " + item.id);
    assert.ok(!("historical_description" in item) && !("historical_significance" in item) && !("sources" in item), "full editorial/evidence data must remain lazy-loaded");
  }
});

test("every complete record is preserved byte-for-byte at the parsed JSON value level in its lazy shard", () => {
  const ids = new Set();
  for (const summary of index.records) {
    const shard = load(recordCache, "record-shards", summary.id);
    const record = shard[summary.id];
    assert.ok(record, "full record must exist for " + summary.id);
    assert.deepEqual(record, niah.find(item => item.id === summary.id), "full record and all provenance fields must be unchanged for " + summary.id);
    ids.add(summary.id);
  }
  assert.equal(ids.size, niah.length);
});

test("source and visual provenance are fully retained in independently lazy-loaded shards", () => {
  const sourceIds = new Set();
  for (const source of sources) {
    const shard = load(sourceCache, "source-shards", source.id);
    assert.deepEqual(shard[source.id], source, "source record must be unchanged: " + source.id);
    sourceIds.add(source.id);
  }
  const visualIds = new Set();
  for (const visual of visuals.records) {
    const shard = load(visualCache, "visual-shards", visual.record_id);
    assert.deepEqual(shard[visual.record_id], visual, "visual record must be unchanged: " + visual.record_id);
    visualIds.add(visual.record_id);
  }
  assert.equal(sourceIds.size, sources.length);
  assert.equal(visualIds.size, visuals.records.length);
});

test("research landing-page source bundle preserves every source cited by research notes", () => {
  const bundle = read("preview/data/research-sources.json.gz");
  const sourceById = new Map(sources.map(source => [source.id, source]));
  const requiredIds = [...new Set(researchItems.flatMap(item => item.source_ids || []))];
  const bundleById = new Map(bundle.map(source => [source.id, source]));
  for (const id of requiredIds) {
    assert.ok(sourceById.has(id), "research source reference must resolve in canonical source registry: " + id);
    assert.deepEqual(bundleById.get(id), sourceById.get(id), "research source bundle must preserve source metadata: " + id);
  }
  assert.equal(bundle.length, requiredIds.length);
});

test("lazy search index retains the searchable content and source metadata", () => {
  assert.equal(search.schema_version, 1);
  assert.equal(search.records.length, niah.length);
  const byId = new Map(search.records);
  const sourceById = new Map(sources.map(source => [source.id, source]));
  for (const record of niah) {
    const text = byId.get(record.id);
    assert.equal(typeof text, "string");
    assert.ok(text.includes(String(record.name || "").replace(/\s+/g, " ").trim().toLocaleLowerCase()), "search text includes record name: " + record.id);
    for (const id of record.sources || []) {
      const source = sourceById.get(id);
      if (source?.name) assert.ok(text.includes(String(source.name).replace(/\s+/g, " ").trim().toLocaleLowerCase()), "search text includes source title: " + record.id);
    }
  }
});


test("the browser detail loader resolves full records, source references and visual evidence from their shards", async () => {
  const app = fs.readFileSync("preview/app/app.js", "utf8");
  const helperStart = app.indexOf("function archiveShardFor(");
  const fetchStart = app.indexOf("async function fetchGzipJson(", helperStart);
  const loaderStart = app.indexOf("function loadArchiveShardNumber(", fetchStart);
  const helperEnd = app.indexOf("function loadSearchIndex()", loaderStart);
  assert.ok(helperStart >= 0 && fetchStart > helperStart && loaderStart > fetchStart && helperEnd > loaderStart);
  const helperCode = app.slice(helperStart, fetchStart) + app.slice(loaderStart, helperEnd);
  const sandbox = {
    SHARD_COUNT: 64,
    state: { shardCache: new Map(), detailCache: new Map() },
    fetchGzipJson: async url => read("preview/data/" + url.replace("./data/", ""))
  };
  vm.runInNewContext(helperCode + "\nglobalThis.testLoadFullRecord=loadFullRecord;", sandbox);
  const record = niah.find(item => Array.isArray(item.sources) && item.sources.length);
  const bundle = await sandbox.testLoadFullRecord(record.id);
  assert.equal(JSON.stringify(bundle.record), JSON.stringify(record));
  const sourceById = new Map(sources.map(source => [source.id, source]));
  const expectedSources = (record.sources || []).map(id => sourceById.get(id)).filter(Boolean);
  assert.equal(JSON.stringify(bundle.sources), JSON.stringify(expectedSources));
  const visualIds = [record.id, record.parent_id].filter(Boolean);
  const expectedVisuals = Object.fromEntries(visuals.records.filter(item => visualIds.includes(item.record_id)).map(item => [item.record_id, item]));
  assert.deepEqual(Object.keys(bundle.visuals).sort(), Object.keys(expectedVisuals).sort());
  for (const id of Object.keys(expectedVisuals)) assert.equal(JSON.stringify(bundle.visuals[id]), JSON.stringify(expectedVisuals[id]));
});


test("the standalone archive page inline application script parses", () => {
  const archivePage = fs.readFileSync("archive.html", "utf8");
  const scriptStart = archivePage.lastIndexOf("<script>");
  const scriptEnd = archivePage.indexOf("</script>", scriptStart);
  assert.ok(scriptStart >= 0 && scriptEnd > scriptStart, "archive application script must be present");
  const script = archivePage.slice(scriptStart + "<script>".length, scriptEnd);
  assert.doesNotThrow(() => new vm.Script(script, { filename: "archive.html inline application" }));
});

test("the separate archive catalogue resolves full records and linked evidence from the same shards", async () => {
  const archivePage = fs.readFileSync("archive.html", "utf8");
  const helperStart = archivePage.indexOf("const SHARD_COUNT=64;");
  const fetchStart = archivePage.indexOf("async function fetchGzipJson(", helperStart);
  const loaderStart = archivePage.indexOf("function loadShardNumber(", fetchStart);
  const helperEnd = archivePage.indexOf("function loadSearchIndex()", loaderStart);
  assert.ok(helperStart >= 0 && fetchStart > helperStart && loaderStart > fetchStart && helperEnd > loaderStart);
  const helperCode = archivePage.slice(helperStart, fetchStart) + archivePage.slice(loaderStart, helperEnd);
  const sandbox = {
    fetchGzipJson: async url => read("preview/data/" + url.replace("./preview/data/", ""))
  };
  vm.runInNewContext(helperCode + "\nglobalThis.testLoadFullRecord=loadFullRecord;", sandbox);
  const record = niah.find(item => Array.isArray(item.sources) && item.sources.length);
  const bundle = await sandbox.testLoadFullRecord(record.id);
  assert.equal(JSON.stringify(bundle.record), JSON.stringify(record));
  const sourceById = new Map(sources.map(source => [source.id, source]));
  const expectedSources = (record.sources || []).map(id => sourceById.get(id)).filter(Boolean);
  assert.equal(JSON.stringify(bundle.sources), JSON.stringify(expectedSources));
  const visualIds = [record.id, record.parent_id].filter(Boolean);
  const expectedVisuals = Object.fromEntries(visuals.records.filter(item => visualIds.includes(item.record_id)).map(item => [item.record_id, item]));
  assert.deepEqual(Object.keys(bundle.visuals).sort(), Object.keys(expectedVisuals).sort());
  for (const id of Object.keys(expectedVisuals)) assert.equal(JSON.stringify(bundle.visuals[id]), JSON.stringify(expectedVisuals[id]));
});

test("first-visit payload is only the compact map index, not the canonical 56 MB datasets", () => {
  const mapIndexBytes = fs.statSync("preview/data/map-index.json.gz").size;
  const canonicalBytes = ["data/niah-registered-objects.json", "data/sources.json", "data/visual-assets.json"]
    .reduce((sum, file) => sum + fs.statSync(file).size, 0);
  assert.ok(mapIndexBytes < 5 * 1024 * 1024, "compressed first-visit map index must stay below 5 MB");
  assert.ok(mapIndexBytes < canonicalBytes * 0.15, "first-visit payload must be at least 85% smaller than the former initial datasets");
  const app = fs.readFileSync("preview/app/app.js", "utf8");
  const archivePage = fs.readFileSync("archive.html", "utf8");
  assert.match(archivePage, /fetchGzipJson\("\.\/preview\/data\/map-index\.json\.gz"\)/, "separate archive catalogue must also start from the compact index");
  assert.match(archivePage, /fetch\("\.\/data\/research\.json"\)/, "small research notes remain available at startup");
  assert.match(archivePage, /fetchGzipJson\("\.\/preview\/data\/research-sources\.json\.gz"\)/, "only the research feed source subset is loaded at startup");
  assert.match(archivePage, /async function loadFullRecord\(id\)/, "archive page must load full evidence records on demand");
  assert.match(archivePage, /function loadSearchIndex\(\)/, "archive page must load full-text search only after a search is entered");
  const archiveStartup = archivePage.indexOf('fetchGzipJson("./preview/data/map-index.json.gz")');
  const archiveRender = archivePage.indexOf("render();syncFromUrl();", archiveStartup);
  assert.ok(archiveStartup >= 0 && archiveRender > archiveStartup, "archive page initial data loading block must be identifiable");
  assert.doesNotMatch(archivePage.slice(archiveStartup, archiveRender), /niah-registered-objects\.json|\/data\/sources\.json|visual-assets\.json/, "archive page startup must not fetch the three large canonical datasets");
  assert.match(app, /const DATA_URL="\.\/data\/map-index\.json\.gz"/);
  assert.doesNotMatch(app.slice(app.indexOf("async function start(){"), app.indexOf('\nif("serviceWorker"')), /niah-registered-objects\.json|sources\.json|visual-assets\.json/);
  const bytes = fs.statSync("preview/data/map-index.json.gz").size;
  const researchBytes = fs.statSync("data/research.json").size;
  const researchSourceBytes = fs.statSync("preview/data/research-sources.json.gz").size;
  const recordShardSizes = fs.readdirSync("preview/data/record-shards").filter(file => file.endsWith(".json.gz")).map(file => fs.statSync(path.join("preview/data/record-shards", file)).size);
  const sourceShardSizes = fs.readdirSync("preview/data/source-shards").filter(file => file.endsWith(".json.gz")).map(file => fs.statSync(path.join("preview/data/source-shards", file)).size);
  const visualShardSizes = fs.readdirSync("preview/data/visual-shards").filter(file => file.endsWith(".json.gz")).map(file => fs.statSync(path.join("preview/data/visual-shards", file)).size);
  assert.equal(recordShardSizes.length, 64);
  assert.equal(sourceShardSizes.length, 64);
  assert.equal(visualShardSizes.length, 64);
  assert.ok(bytes + researchBytes + researchSourceBytes < 1024 * 1024, "archive landing page initial data including research source links must stay below 1 MB");
  assert.ok(Math.max(...recordShardSizes) < 512 * 1024, "each full-record shard must stay below 512 KB");
  assert.ok(Math.max(...sourceShardSizes) < 256 * 1024, "each source shard must stay below 256 KB");
  assert.ok(Math.max(...visualShardSizes) < 256 * 1024, "each visual shard must stay below 256 KB");
  console.log("Map first-visit data: " + bytes + " bytes; archive landing data including research and referenced sources: " + (bytes + researchBytes + researchSourceBytes) + " bytes; former initial archive datasets: " + canonicalBytes + " bytes; map data reduction: " + (100 - bytes / canonicalBytes * 100).toFixed(2) + "%.");
  console.log("Lazy shard maxima: record " + Math.max(...recordShardSizes) + " bytes; source " + Math.max(...sourceShardSizes) + " bytes; visual " + Math.max(...visualShardSizes) + " bytes; search index " + fs.statSync("preview/data/search-index.json.gz").size + " bytes (loaded only when searching).");
});
