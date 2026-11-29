import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const js = await readFile(new URL("../field/field.js", import.meta.url), "utf8");
const html = await readFile(new URL("../field/index.html", import.meta.url), "utf8");

test("blocked IndexedDB upgrade gives an actionable error instead of leaving the vault loading", async () => {
  const request = {};
  const source = js.slice(js.indexOf("function openDb("), js.indexOf("\nfunction request"));
  const context = {
    indexedDB: { open: () => request },
    DB_NAME: "test-vault",
    DB_VERSION: 1,
    setTimeout: () => 1,
    clearTimeout: () => {}
  };
  vm.runInNewContext(source, context);
  const opening = context.openDb();
  request.onblocked();
  await assert.rejects(opening, /blocked by another open browser tab/);
});

test("IndexedDB open timeout reports a recoverable instruction", async () => {
  const request = {};
  const context = {
    indexedDB: { open: () => request },
    DB_NAME: "test-vault",
    DB_VERSION: 1,
    setTimeout: callback => { callback(); return 1; },
    clearTimeout: () => {}
  };
  const source = js.slice(js.indexOf("function openDb("), js.indexOf("\nfunction request"));
  vm.runInNewContext(source, context);
  await assert.rejects(context.openDb(), /Timed out opening the local vault/);
});

test("IndexedDB open reports blocked tabs and has a finite timeout", () => {
  assert.ok(js.includes("function openDb(timeoutMs=15000)"));
  assert.ok(js.includes("req.onblocked="));
  assert.ok(js.includes("Timed out opening the local vault"));
  assert.ok(js.includes("db.onversionchange=()=>db.close()"));
});

test("field recorder loads the compact full-archive index rather than the 36 MB master catalogue", () => {
  assert.ok(js.includes('const CATALOGUE_URL = "../data/field-search-index.json";'));
  assert.ok(!js.includes('../data/objects.json'));
  assert.ok(html.includes('field.js?v=20261129-1215'));
});

test("field visit cannot be saved before five accepted GPS fixes", () => {
  assert.ok(js.includes("state.gpsSamples.length<5"));
  assert.ok(js.includes("Capture all five accepted high-accuracy GPS readings"));
});

test("vault metadata lookup uses the IndexedDB key, not a key object", () => {
  assert.match(js, /async function vaultMeta\(\)\{return request\("meta","get","vault"\);\}/);
  assert.doesNotMatch(js, /request\("meta","get",\{\s*key\s*:\s*"vault"\s*\}\)/);
});

test("vault metadata store uses the matching keyPath", () => {
  assert.match(js, /createObjectStore\("meta",\{keyPath:"key"\}\)/);
  assert.match(js, /put\("meta",\{key:"vault",/);
});

test("initialisation enables the passphrase form only after storage is ready", () => {
  assert.match(js, /state\.db=await openDb\(\);const meta=await vaultMeta\(\);[\s\S]*?bind\(\);button\.disabled=false;/);
  assert.match(js, /Vault initialisation failed:/);
  assert.match(js, /console\.error\("CICAN field recorder initialisation failed",error\)/);
});

test("passphrase submission disables duplicate submits and reports unlock errors", () => {
  assert.match(js, /button\.disabled=true;button\.textContent="OPENING VAULT…"/);
  assert.match(js, /Vault could not be opened:/);
});

test("field recorder loads versioned assets to avoid stale mobile cache", () => {
  assert.match(html, /field\.css\?v=\d{8}-\d{4}/);
  assert.match(html, /field\.js\?v=\d{8}-\d{4}/);
});

test("IndexedDB reads always use readonly transaction mode", () => {
  assert.match(js, /function request\(store,operation="getAll",value\)[\s\S]*?state\.db\.transaction\(store,"readonly"\)/);
  assert.match(js, /operation==="get"\?objectStore\.get\(value\):objectStore\.getAll\(\)/);
  assert.doesNotMatch(js, /state\.db\.transaction\(store,method\)/);
});
