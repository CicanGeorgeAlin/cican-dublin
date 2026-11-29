import test from "node:test";
import assert from "node:assert/strict";

const base = "https://cicangeorgealin.github.io/cican-dublin";
const timeoutMs = 20000;

async function get(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(timeoutMs), redirect: "follow" });
  assert.equal(response.ok, true, url + " returned HTTP " + response.status);
  const style = url.includes("/styles/liberty") ? await response.clone().json() : null;
  const body = await response.arrayBuffer();
  assert.ok(body.byteLength > 0, url + " returned an empty response");
  return { response, bytes: body.byteLength, style };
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
