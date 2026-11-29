import test from "node:test";
import assert from "node:assert/strict";

const base = "https://cicangeorgealin.github.io/cican-dublin";
const timeoutMs = 20000;

async function get(url) {
  const started = performance.now();
  const response = await fetch(url, { signal: AbortSignal.timeout(timeoutMs), redirect: "follow" });
  const headersAt = performance.now();
  assert.equal(response.ok, true, url + " returned HTTP " + response.status);
  const style = url.includes("/styles/liberty") ? await response.clone().json() : null;
  const body = await response.arrayBuffer();
  const finished = performance.now();
  assert.ok(body.byteLength > 0, url + " returned an empty response");
  return { response, bytes: body.byteLength, style, ttfbMs: +(headersAt-started).toFixed(1), downloadMs: +(finished-headersAt).toFixed(1), totalMs: +(finished-started).toFixed(1) };
}

test("live GitHub Pages shell and critical assets survive three sequential network passes", { timeout: 120000 }, async () => {
  const paths = [
    "/",
    "/preview/app.html",
    "/preview/app/app.js",
    "/preview/app/app.css",
    "/assets/social-preview.jpg",
    "/data/niah-registered-objects.json"
  ];
  const results = [];
  for (let pass = 1; pass <= 3; pass++) {
    for (const path of paths) {
      const result = await get(base + path);
      results.push({ pass, path, bytes: result.bytes });
    }
  }
  assert.equal(results.length, 18);
  console.log("Live Pages network passes:", JSON.stringify(results));
});

test("live homepage withstands a small concurrent request burst", { timeout: 60000 }, async () => {
  const started = Date.now();
  const results = await Promise.all(Array.from({ length: 10 }, () => get(base + "/")));
  const elapsed = Date.now() - started;
  assert.equal(results.length, 10);
  assert.ok(results.every(item => item.bytes > 0));
  console.log("10 concurrent homepage requests completed in", elapsed, "ms");
});

test("live MapLibre CDN and OpenFreeMap style endpoints respond", { timeout: 60000 }, async () => {
  const urls = [
    "https://cdn.jsdelivr.net/npm/maplibre-gl@5.12.0/dist/maplibre-gl.js",
    "https://cdn.jsdelivr.net/npm/maplibre-gl@5.12.0/dist/maplibre-gl.css",
    "https://tiles.openfreemap.org/styles/liberty"
  ];
  const results = await Promise.all(urls.map(get));
  assert.equal(results.length, urls.length);
  const style = results[2].style;
  assert.ok(style && typeof style.version === "number", "OpenFreeMap must return a style JSON document");
  console.log("Map dependencies:", results.map((item, index) => ({ url: urls[index], bytes: item.bytes })));
});

test("live resource timing benchmark identifies the largest transfer costs", { timeout: 90000 }, async () => {
  const paths = ["/", "/preview/app.html", "/preview/app/app.js", "/preview/app/app.css", "/assets/social-preview.jpg", "/data/niah-registered-objects.json"];
  const results = [];
  for (const path of paths) {
    const sample = await get(base + path);
    results.push({ path, bytes: sample.bytes, ttfbMs: sample.ttfbMs, downloadMs: sample.downloadMs, totalMs: sample.totalMs });
  }
  console.log("LIVE RESOURCE TIMING BENCHMARK:", JSON.stringify(results));
  const catalogue = results.find(item => item.path.endsWith("niah-registered-objects.json"));
  assert.ok(catalogue && catalogue.bytes > 0, "full catalogue transfer must be measurable");
  assert.ok(results.every(item => Number.isFinite(item.totalMs)), "all resource timings must be finite");
});

test("live homepage concurrency benchmark at 1, 5 and 20 clients", { timeout: 90000 }, async () => {
  const batches = [];
  for (const concurrency of [1, 5, 20]) {
    const started = performance.now();
    const results = await Promise.all(Array.from({ length: concurrency }, () => get(base + "/")));
    const elapsed = performance.now() - started;
    assert.equal(results.length, concurrency);
    assert.ok(results.every(item => item.bytes > 0));
    batches.push({ concurrency, totalMs: +elapsed.toFixed(1), averageMs: +(elapsed/concurrency).toFixed(1) });
  }
  console.log("LIVE CONCURRENCY BENCHMARK:", JSON.stringify(batches));
});
