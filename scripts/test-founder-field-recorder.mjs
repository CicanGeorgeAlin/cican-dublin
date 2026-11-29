import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const js = await readFile(new URL("../field/field.js", import.meta.url), "utf8");
const html = await readFile(new URL("../field/index.html", import.meta.url), "utf8");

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
