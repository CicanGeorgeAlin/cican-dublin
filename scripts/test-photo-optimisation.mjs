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
  for(const forbidden of ["navigator.geolocation","gpsSamples","startGps","capture-gps","latitude","longitude"])assert.ok(!app.includes(forbidden));
  for(const forbidden of ["GPS","coordinates","vault passphrase"])assert.ok(!page.toLowerCase().includes(forbidden.toLowerCase()));
});

test("camera capture creates a tiny thumbnail and a full WebP photo",()=>{
  assert.ok(page.includes('capture="environment"'));
  assert.ok(app.includes("makeVariant(source,1280,55*1024"));
  assert.ok(app.includes("makeVariant(source,360,12*1024"));
  assert.ok(app.includes("MAX_FULL_BYTES=64*1024,MAX_THUMB_BYTES=16*1024"));
  assert.ok(app.includes("const total=full.blob.size+thumbnail.blob.size"));
  assert.ok(app.includes("thumbnail_url:SITE+thumbnailPath"));
  assert.ok(app.includes("full_size_bytes:variants.full.blob.size"));
  assert.ok(app.includes("thumbnail_size_bytes:variants.thumbnail.blob.size"));
  assert.ok(app.includes('mime_type:"image/webp"'));
  assert.ok(app.includes("exif_removed:true"));
  assert.ok(app.includes("total>MAX_PUBLIC_BYTES"));
});

test("uploads publish both images and their location index atomically",()=>{
  assert.ok(app.includes("login/device/code"));
  assert.ok(app.includes("repository_id:REPOSITORY_ID"));
  assert.ok(app.includes("assets/founder-photos/"));
  assert.ok(app.includes('PHOTO_INDEX_DIR="data/photo-index/by-object/'));
  assert.ok(app.includes("publishPhotoAndIndex(["));
  assert.ok(app.includes("path:fullPath,bytes:await variants.full.blob.arrayBuffer()"));
  assert.ok(app.includes("path:thumbnailPath,bytes:await variants.thumbnail.blob.arrayBuffer()"));
  assert.ok(app.includes("/git/blobs"));
  assert.ok(app.includes("/git/trees"));
  assert.ok(app.includes("/git/refs/heads"));
  assert.ok(!app.includes("putFile("));
  assert.ok(app.includes("FOUNDER_CREATED_PERMISSION_CONFIRMED"));
});

test("photo schema enforces the combined 80 KB budget",()=>{
  assert.equal(indexSchema.properties.photos.maxItems,1);
  assert.equal(photoSchema.properties.size_bytes.maximum,80*1024);
  assert.equal(photoSchema.properties.full_size_bytes.maximum,64*1024);
  assert.equal(photoSchema.properties.thumbnail_size_bytes.maximum,16*1024);
  for(const key of ["thumbnail_url","full_size_bytes","thumbnail_size_bytes","thumbnail_width","thumbnail_height"])assert.ok(photoSchema.required.includes(key));
});

test("archive shows thumbnails and opens the full photo",()=>{
  assert.ok(archive.includes("thumbnailUrl=safeUrl(image.thumbnail_url||image.image_url)"));
  assert.ok(archive.includes("OPEN FULL PHOTOGRAPH"));
  assert.ok(archive.includes('loading="lazy" decoding="async"'));
  assert.ok(archive.includes("photo-index/by-object"));
});

test("map shows thumbnails but the viewer uses the full photo URL",()=>{
  assert.ok(mapApp.includes("thumbnail_url||photo.image_url"));
  assert.ok(mapApp.includes("thumbnail_url||item.image_url"));
  assert.ok(mapApp.includes("src=\"'+esc(photo.image_url)+'\""));
  assert.ok(mapApp.includes("openPhotoViewer(founder,r.name)"));
  assert.ok(mapApp.includes("data/photo-index/by-object"));
});

test("service worker does not precache photo indexes or image assets",()=>{
  for(const forbidden of ["founder-photos.json","photo-index/by-object","assets/founder-photos"])assert.ok(!serviceWorker.includes(forbidden));
});

test("legacy global manifest remains empty",()=>{
  assert.deepEqual(legacyManifest,{schema_version:1,photos:[]});
});

test("archive inline JavaScript parses successfully",()=>{
  const start=archive.lastIndexOf("<script>");
  const end=archive.indexOf("</script>",start);
  assert.ok(start>=0&&end>start,"Expected the final inline archive script");
  assert.doesNotThrow(()=>new vm.Script(archive.slice(start+8,end)));
});
