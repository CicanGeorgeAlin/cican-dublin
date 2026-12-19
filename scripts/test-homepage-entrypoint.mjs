import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const home = fs.readFileSync("index.html", "utf8");
const app = fs.readFileSync("preview/app/app.js", "utf8");
const previewPage = fs.readFileSync("preview/app.html", "utf8");
const css = fs.readFileSync("preview/app/app.css", "utf8");

test("public homepage resolves its map application through the preview base path", () => {
  assert.match(home, /<base href="\.\/preview\/">/);
  assert.match(home, /id="map"/);
  assert.match(home, /id="locate-button"/);
  assert.match(home, /src="\.\/app\/app\.js(?:\?[^"]*)?" defer/);
  assert.ok(fs.existsSync("preview/app/app.js"), "base-relative application script must exist");
  assert.ok(fs.existsSync("preview/app/app.css"), "production map stylesheet must exist");
});

test("map application fetches the shared root data through the preview base path", () => {
  assert.match(app, /const DATA_URL="\.\.\/data\/objects\.json"/);
  assert.ok(fs.existsSync("data/objects.json"), "complete master archive catalogue must exist");
  assert.ok(fs.existsSync("data/niah-registered-objects.json"), "NIAH registration subset must remain available for independent audit");
  assert.ok(fs.existsSync("data/sources.json"), "source catalogue must exist");
  assert.ok(fs.existsSync("data/visual-assets.json"), "visual inventory must exist");
});

test("standalone preview remains noindex to avoid duplicate public landing pages", () => {
  assert.match(previewPage, /<meta name="robots" content="noindex,follow">/);
});


test("desktop layout keeps the editorial discovery column visible beside the map", () => {
  assert.match(css, /@media\s*\(min-width:\s*851px\)[\s\S]*?\.discovery-panel\{[^}]*display:flex!important/);
});
