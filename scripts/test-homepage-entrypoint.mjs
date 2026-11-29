import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const root = fs.readFileSync("index.html", "utf8");
const appPage = fs.readFileSync("preview/app.html", "utf8");

test("public homepage forwards visitors to the production map app", () => {
  assert.match(root, /http-equiv="refresh" content="0;url=\.\/preview\/app\.html"/);
  assert.match(root, /location\.replace\("\.\/preview\/app\.html"\)/);
  assert.match(root, /href="\.\/preview\/app\.html"/);
});

test("production app is indexable and loads its real relative assets", () => {
  assert.match(appPage, /<meta name="robots" content="index,follow">/);
  assert.match(appPage, /href="\.\/app\/app\.css/);
  assert.match(appPage, /href="\.\/manifest\.webmanifest"/);
  assert.match(appPage, /src="\.\/app\/app\.js/);
  assert.ok(fs.existsSync("preview/app/app.css"), "production app stylesheet must exist");
  assert.ok(fs.existsSync("preview/app/app.js"), "production app JavaScript must exist");
  assert.ok(fs.existsSync("preview/data/niah-registered-objects.json") === false, "data is served from the shared root data directory");
  assert.ok(fs.existsSync("data/niah-registered-objects.json"), "shared NIAH catalogue must exist");
});
