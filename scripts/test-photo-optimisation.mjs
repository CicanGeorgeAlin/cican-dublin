import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const app=fs.readFileSync("field/field.js","utf8");
const page=fs.readFileSync("field/index.html","utf8");
const archive=fs.readFileSync("archive.html","utf8");
const manifest=JSON.parse(fs.readFileSync("data/founder-photos.json","utf8"));
const schema=JSON.parse(fs.readFileSync("schemas/founder-photo.schema.json","utf8"));
test("photo-first recorder has no GPS or coordinate workflow",()=>{
 assert.doesNotMatch(app,/navigator\.geolocation|gpsSamples|startGps|capture-gps|latitude|longitude/);
 assert.doesNotMatch(page,/GPS|coordinates|vault passphrase/i);
});
test("camera capture is compressed into one lightweight WebP file",()=>{
 assert.match(page,/capture="environment"/);
 assert.match(app,/makeVariant\(source,1280,55\*1024/);
 assert.match(app,/MAX_PUBLIC_BYTES=90\*1024/);
 assert.match(app,/image\/webp/);
 assert.match(app,/exif_removed:true/);
 assert.doesNotMatch(app,/thumbnail_url|detail_url|thumbnail_size_bytes|detail_size_bytes/);
});
test("photograph uploads directly to the repository after capture",()=>{
 assert.match(app,/login\/device\/code/);
 assert.match(app,/repository_id:REPOSITORY_ID/);
 assert.match(app,/assets\/founder-photos/);
 assert.match(app,/data\/founder-photos\.json/);
 assert.match(app,/putFile\(base\+"\.webp"/);
 assert.match(app,/FOUNDER_CREATED_PERMISSION_CONFIRMED/);
});
test("public archive displays uploaded founder photos against their selected record",()=>{
 assert.match(archive,/photo-index\\/by-object/);\n assert.match(archive,/loadFounderPhotoGallery\\(record\\)/);\n assert.doesNotMatch(archive,/founder-photos\\.json/);
 assert.match(archive,/founderRecordPhotos/);
 assert.match(archive,/OPEN PHOTO UPLOADER/);
 assert.doesNotMatch(archive,/placePhoto|photoPreview/);
});
test("founder photo manifest starts empty and has a strict single-image schema",()=>{
 assert.deepEqual(manifest,{schema_version:1,photos:[]});
 assert.equal(schema.type,"object");
 assert.ok(schema.required.includes("object_id"));
 assert.ok(schema.required.includes("image_url"));
 assert.ok(schema.required.includes("size_bytes"));
});
