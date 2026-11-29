import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const app = fs.readFileSync("field/field.js", "utf8");
const page = fs.readFileSync("field/index.html", "utf8");
const schema = JSON.parse(fs.readFileSync("schemas/field-observation.schema.json", "utf8"));
const photoSchema = schema.$defs.photo;
test("Field Recorder preserves the untouched original and creates WebP derivatives", () => {
  assert.match(app, /bytes:await fileToArrayBuffer\(file\)/);
  assert.match(app, /makeWebpVariant\(decoded,1440,120\*1024,0\.76\)/);
  assert.match(app, /makeWebpVariant\(decoded,360,18\*1024,0\.62\)/);
  assert.match(app, /blob\.type!=="image\/webp"/);
  assert.match(app, /imageOrientation:"from-image"/);
  assert.match(app, /variant:"original"/);
  assert.match(app, /variantId=photo\.id\+":"\+variant/);
});
test("original photographs and WebP variants are encrypted in the local vault", () => {
  assert.match(app, /const encrypted=await encryptBytes\(photo\.bytes\)/);
  assert.match(app, /const encoded=await encryptBytes\(item\.bytes\)/);
  assert.match(app, /EXPORT ENCRYPTED BACKUP/);
  assert.match(app, /async function exportBackup\(\)/);
});
test("review handoff contains WebP derivatives, not full-resolution original bytes", () => {
  assert.match(app, /CICAN_FOUNDER_FIELD_HANDOFF_V2/);
  assert.match(app, /detail_webp/);
  assert.match(app, /thumbnail_webp/);
  assert.match(app, /original_preserved_in_encrypted_vault:true/);
  assert.doesNotMatch(app, /data_base64:b64\(plain\)/);
});
test("mobile recorder explains the image limits and supported formats", () => {
  assert.match(page, /image\/jpeg,image\/png,image\/webp/);
  assert.match(page, /target ≤120 KB/);
  assert.match(page, /target ≤18 KB/);
  assert.match(page, /originals remain in your encrypted backup/);
});
test("field observation schema records WebP sizes and dimensions", () => {
  for (const key of ["webp_detail_mime_type","webp_detail_size_bytes","webp_detail_width","webp_detail_height","webp_thumbnail_mime_type","webp_thumbnail_size_bytes","webp_thumbnail_width","webp_thumbnail_height","webp_thumbnail_target_met"]) assert.ok(photoSchema.properties[key], "Missing photo metadata property: " + key);
  assert.equal(photoSchema.additionalProperties, false);
});
