import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const app=fs.readFileSync("field/field.js","utf8");
const page=fs.readFileSync("field/index.html","utf8");
const archive=fs.readFileSync("archive.html","utf8");
const serviceWorker=fs.readFileSync("service-worker.js","utf8");
const mapApp=fs.readFileSync("preview/app/app.js","utf8");
const legacyManifest=JSON.parse(fs.readFileSync("data/founder-photos.json","utf8"));
const photoSchema=JSON.parse(fs.readFileSync("schemas/founder-photo.schema.json","utf8"));
const indexSchema=JSON.parse(fs.readFileSync("schemas/founder-photo-index.schema.json","utf8"));

test("photo-first recorder has no GPS or coordinate workflow",()=>{
  assert.doesNotMatch(app,/navigator\.geolocation|gpsSamples|startGps|capture-gps|latitude|longitude/);
  assert.doesNotMatch(page,/GPS|coordinates|vault passphrase/i);
});

test("camera capture is compressed into one small WebP derivative",()=>{
  assert.match(page,/capture="environment"/);
  assert.match(app,/makeVariant\(source,1280,55\*1024/);
  assert.match(app,/MAX_PUBLIC_BYTES=80\*1024/);
  assert.match(app,/image\/webp/);
  assert.match(app,/exif_removed:true/);
  assert.doesNotMatch(app,/thumbnail_url|detail_url|thumbnail_size_bytes|detail_size_bytes/);
});

test("uploads use per-location photo indexes and the existing GitHub Device Flow",()=>{
  assert.match(app,/login\/device\/code/);
  assert.match(app,/repository_id:REPOSITORY_ID/);
  assert.match(app,/assets\/founder-photos/);
  assert.match(app,/PHOTO_INDEX_DIR="data\/photo-index\/by-object\//);
  assert.match(app,/getObjectPhotoIndex\(state\.selected\.id\)/);
  assert.match(app,/publishPhotoAndIndex\(base\+"\.webp"/);
  assert.match(app,/\/git\/blobs/);
  assert.match(app,/\/git\/trees/);
  assert.match(app,/\/git\/refs\/heads/);
  assert.match(app,/FOUNDER_CREATED_PERMISSION_CONFIRMED/);
  assert.doesNotMatch(app,/MANIFEST_PATH|data\/founder-photos\.json/);
});

test("V1 enforces one primary founder photograph per archive record",()=>{
  assert.match(app,/one primary founder photograph/);
  assert.equal(indexSchema.properties.photos.maxItems,1);
  assert.equal(photoSchema.properties.size_bytes.maximum,80*1024);
});

test("archive fetches photo metadata only after a record is opened",()=>{
  assert.match(archive,/loadFounderPhotoGallery\(record\)/);
  assert.match(archive,/photo-index\/by-object/);
  assert.doesNotMatch(archive,/founder-photos\.json|founderPhotos|founderRecordPhotos/);
  assert.match(archive,/loading="lazy" decoding="async"/);
});

test("service worker does not precache the photo catalogue or image collection",()=>{
  assert.doesNotMatch(serviceWorker,/founder-photos\.json|photo-index\/by-object|assets\/founder-photos/);
});

test("legacy global manifest remains empty and the per-record schema is strict",()=>{
  assert.deepEqual(legacyManifest,{schema_version:1,photos:[]});
  assert.equal(indexSchema.type,"object");
  assert.ok(indexSchema.required.includes("object_id"));
  assert.ok(indexSchema.required.includes("photos"));
  assert.equal(indexSchema.properties.schema_version.const,1);
});

test("map loads a founder photo index only for the selected place",()=>{
  assert.ok(mapApp.includes("async function loadFounderPhoto(r)"));
  assert.ok(mapApp.includes("data/photo-index/by-object"));
  assert.ok(mapApp.includes("loadFounderPhoto(r).then"));
  assert.ok(mapApp.includes("founderPhotoRequests:new Map"));
  assert.ok(mapApp.includes("CICAN FIELD PHOTOGRAPH"));
});

test("archive inline JavaScript parses successfully",()=>{
  const start=archive.lastIndexOf("<script>");
  const end=archive.indexOf("</script>",start);
  assert.ok(start>=0&&end>start,"Expected the final inline archive script");
  assert.doesNotThrow(()=>new vm.Script(archive.slice(start+8,end)));
});
