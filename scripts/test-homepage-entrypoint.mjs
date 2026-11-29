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
  assert.match(home, /src="\.\/app\/app\.js\?v=gps-live-network-20261129" defer/);
  assert.doesNotMatch(home, /https:\/\/unpkg\.com\/maplibre-gl@[^"]+\.js/);
  assert.doesNotMatch(home, /https:\/\/unpkg\.com\/maplibre-gl@[^"]+\.css/);
  assert.match(home, /assets\/social-preview\.jpg/);
  assert.ok(fs.existsSync("assets/social-preview.jpg"), "social preview image must exist");
  assert.ok(fs.existsSync("preview/app/app.js"), "base-relative application script must exist");
  assert.ok(fs.existsSync("preview/app/app.css"), "production map stylesheet must exist");
});

test("map application fetches the shared root data through the preview base path", () => {
  assert.match(app, /const DATA_URL="\.\.\/data\/niah-registered-objects\.json"/);
  assert.ok(fs.existsSync("data/niah-registered-objects.json"), "shared NIAH catalogue must exist");
  assert.ok(fs.existsSync("data/sources.json"), "source catalogue must exist");
  assert.ok(fs.existsSync("data/visual-assets.json"), "visual inventory must exist");
});

test("standalone preview remains noindex to avoid duplicate public landing pages", () => {
  assert.match(previewPage, /<meta name="robots" content="noindex,follow">/);
});

test("public app and standalone map start without render-blocking MapLibre CDN tags", () => {\n  assert.doesNotMatch(home, /<script[^>]+src="https:\\/\\/unpkg\\.com\\/maplibre-gl/);\n  assert.doesNotMatch(home, /<link[^>]+href="https:\\/\\/unpkg\\.com\\/maplibre-gl/);\n  assert.doesNotMatch(previewPage, /<script[^>]+src="https:\\/\\/unpkg\\.com\\/maplibre-gl/);\n  assert.doesNotMatch(previewPage, /<link[^>]+href="https:\\/\\/unpkg\\.com\\/maplibre-gl/);\n  assert.match(previewPage, /app\\/app\\.js\\?v=gps-live-network-20261129/);\n});\n