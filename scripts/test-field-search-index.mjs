import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source=JSON.parse(await readFile(new URL("../data/objects.json",import.meta.url),"utf8"));
const index=JSON.parse(await readFile(new URL("../data/field-search-index.json",import.meta.url),"utf8"));

test("compact field index preserves every master archive object ID",()=>{
  assert.equal(index.length,source.length);
  assert.deepEqual(index.map(row=>row.id),source.map(row=>row.id));
  assert.equal(new Set(index.map(row=>row.id)).size,index.length);
});

test("compact field index includes all fields needed for field selection and provenance",()=>{
  const required=["id","name","address","district","national_inventory_reference","local_authority","county","townland","latitude","longitude","coordinate_status","coordinate_source","coordinate_role"];
  for(const row of index)for(const field of required)assert.ok(Object.hasOwn(row,field),"missing "+field+" on "+row.id);
});

test("compact field index is materially smaller than the full master catalogue",async()=>{
  const fullBytes=(await readFile(new URL("../data/objects.json",import.meta.url))).byteLength;
  const indexBytes=(await readFile(new URL("../data/field-search-index.json",import.meta.url))).byteLength;
  assert.ok(indexBytes<fullBytes*0.35,"field index should use less than 35% of full catalogue size");
});
