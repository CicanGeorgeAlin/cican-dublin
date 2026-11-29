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
test("camera capture is compressed into lightweight WebP derivatives",()=>{
 assert.match(page,/capture="environment"/);
 assert.match(app,/makeVariant\(source,1440,120\*1024/);
 assert.match(app,/makeVariant\(source,360,18\*1024/);
 assert.match(app,/image\/webp/);
 assert.match(app,/exif_removed:true/);
});
test("photograph uploads directly to the repository after capture",()=>{
 assert.match(app,/login\/device\/code/);
 assert.match(app,/repository_id:REPOSITORY_ID/);
 assert.match(app,/assets\/founder-photos/);
 assert.match(app,/data\/founder-photos\.json/);\n assert.match(app,/base+"\\.webp"/);\n assert.doesNotMatch(app,/thumbnail_url|detail_url|thumbnail_size_bytes|detail_size_bytes/);
 assert.match(app,/FOUNDER_CREATED_PERMISSION_CONFIRMED/);
});
test("public archive displays uploaded founder photos against their selected record",()=>{
 assert.match(archive,/founder-photos/);
 assert.match(archive,/founderRecordPhotos/);
 assert.match(archive,/OPEN PHOTO UPLOADER/);
 assert.doesNotMatch(archive,/placePhoto|photoPreview/);
});
test("founder photo manifest starts empty and has a strict schema",()=>{
 assert.deepEqual(manifest,{schema_version:1,photos:[]});
 assert.equal(schema.type,"object");
 assert.ok(schema.required.includes("object_id"));
 assert.ok(schema.required.includes("detail_url"));
 assert.ok(schema.required.includes("thumbnail_url"));
});
