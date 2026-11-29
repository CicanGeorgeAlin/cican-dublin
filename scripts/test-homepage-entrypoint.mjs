import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const home = fs.readFileSync("index.html", "utf8");
const app = fs.readFileSync("preview/app/app.js", "utf8");
const previewPage = fs.readFileSync("preview/app.html", "utf8");

test("public homepage resolves its map application through the preview base path", () => {
  assert.match(home, /<base href="\.\/preview\/">/);
  assert.match(home, /id="map"/);
  assert.match(home, /id="locate-button"/);
  assert.match(home, /src="\.\/app\/app\.js\?v=lazy-archive-index-20261129" defer/);
  assert.doesNotMatch(home, /https:\/\/unpkg\.com\/maplibre-gl@[^"]+\.js/);
  assert.doesNotMatch(home, /https:\/\/unpkg\.com\/maplibre-gl@[^"]+\.css/);
  assert.match(home, /assets\/social-preview\.jpg/);
  assert.ok(fs.existsSync("assets/social-preview.jpg"), "social preview image must exist");
  assert.ok(fs.existsSync("preview/app/app.js"), "base-relative application script must exist");
  assert.ok(fs.existsSync("preview/app/app.css"), "production map stylesheet must exist");
});

test("map application starts from the compressed compact index and keeps canonical files intact", () => {
  assert.match(app, /const DATA_URL="\.\/data\/map-index\.json\.gz"/);
  assert.ok(fs.existsSync("preview/data/map-index.json.gz"), "compact generated map index must exist");
  assert.ok(fs.existsSync("data/niah-registered-objects.json"), "canonical NIAH catalogue must remain preserved");
  assert.ok(fs.existsSync("data/sources.json") && fs.existsSync("data/visual-assets.json"), "canonical source and visual registries must remain preserved");
  assert.match(app, /async function loadFullRecord\(id\)/);
  assert.match(app, /function loadSearchIndex\(\)/);
  assert.match(app, /new DecompressionStream\("gzip"\)/);
  assert.match(app, /const folder=kind\+"-shards"/);
  assert.match(app, /loadArchiveShard\("record",id\)/);
  assert.match(app, /loadArchiveShardNumber\("source",shard\)/);
  assert.match(app, /loadArchiveShardNumber\("visual",shard\)/);
});

test("standalone preview remains noindex to avoid duplicate public landing pages", () => {
  assert.match(previewPage, /<meta name="robots" content="noindex,follow">/);
});

test("public app and standalone map start without render-blocking MapLibre CDN tags", () => {
  assert.doesNotMatch(home, /<script[^>]+src="https:\/\/unpkg\.com\/maplibre-gl/);
  assert.doesNotMatch(home, /<link[^>]+href="https:\/\/unpkg\.com\/maplibre-gl/);
  assert.doesNotMatch(previewPage, /<script[^>]+src="https:\/\/unpkg\.com\/maplibre-gl/);
  assert.doesNotMatch(previewPage, /<link[^>]+href="https:\/\/unpkg\.com\/maplibre-gl/);
  assert.match(previewPage, /app\/app\.js\?v=lazy-archive-index-20261129/);
});

test("compact index and optional map dependencies start concurrently without loading full data", () => {
  const start = app.slice(app.indexOf("async function start(){"), app.indexOf('\nif("serviceWorker"'));
  assert.match(start, /const archivePromise=fetchGzipJson\(DATA_URL\)/);
  assert.ok(start.indexOf("const archivePromise=") < start.indexOf("const mapPromise="), "compact index fetch must start before optional map dependency loading");
  assert.match(start, /const mapPromise=\(async\(\)=>/);
  assert.match(start, /void mapPromise;/, "map startup must run independently without blocking archive rendering");
  assert.match(start, /data\.records/);
  const renderAt = start.indexOf("populateFilters();addMarkers();updateArchiveStats();renderList();");
  assert.ok(renderAt > 0, "archive list rendering must remain present");
  assert.ok(start.indexOf("void mapPromise;") < renderAt, "archive list must render without awaiting optional map startup");
  assert.doesNotMatch(start, /niah-registered-objects\.json|sources\.json|visual-assets\.json/);
  assert.doesNotMatch(start.slice(0, renderAt), /await mapPromise/);
});

test("service worker precaches only the compact map index and caches detail shards on demand", () => {
  const worker = fs.readFileSync("service-worker.js", "utf8");
  const shell = worker.slice(worker.indexOf("const SHELL=["), worker.indexOf("];", worker.indexOf("const SHELL=[")));
  assert.match(shell, /preview\/data\/map-index\.json\.gz/);
  assert.doesNotMatch(shell, /niah-registered-objects\.json|sources\.json|visual-assets\.json/);
  assert.match(worker, /ARCHIVE_DATA_PREFIX/);
  assert.match(worker, /\.json\.gz/);
  assert.match(worker, /event\.waitUntil\(fetch\(request,\{cache:"no-cache"\}\)/);
  assert.match(worker, /return cached;/);
  assert.match(worker, /cican-dublin-root-v37/);
});
