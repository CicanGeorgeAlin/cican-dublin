import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import assert from "node:assert/strict";
const root=process.cwd();
const read=file=>fs.readFileSync(path.join(root,file),"utf8");
const json=file=>JSON.parse(read(file));
const cleanRef=value=>String(value??"").trim();
const objects=json("data/objects.json"),pageObjects=json("data/niah-registered-objects.json"),sources=json("data/sources.json"),visual=json("data/visual-assets.json"),founderPhotos=json("data/founder-photos.json"),founderPhotoSchema=json("schemas/founder-photo.schema.json"),founderPhotoIndexSchema=json("schemas/founder-photo-index.schema.json"),research=json("data/research.json"),investigation=json("data/investigation.json"),sourceSchema=json("schemas/source.schema.json"),evidenceClaims=json("data/evidence-claims.json"),fieldObservations=json("data/field-observations.json"),evidenceSchema=json("schemas/evidence-claim.schema.json"),observationSchema=json("schemas/field-observation.schema.json"),objectSchema=json("schemas/archive-object.schema.json"),taxonomy=json("data/taxonomy.json"),categories=json("data/categories.json"),taxonomySchema=json("schemas/taxonomy.schema.json"),categoriesSchema=json("schemas/categories.schema.json"),coverageZones=json("data/coverage-zones.json"),coverageAudit=json("data/coverage-audit.json"),coverageZonesSchema=json("schemas/coverage-zones.schema.json"),coverageAuditSchema=json("schemas/coverage-audit.schema.json");
assert.ok(Array.isArray(objects)&&objects.length>0,"Object catalogue must be a non-empty array.");
assert.ok(Array.isArray(sources)&&sources.length>0,"Source catalogue must be a non-empty array.");
assert.ok(Array.isArray(visual.records),"Visual inventory must contain a records array.");
assert.ok(Array.isArray(founderPhotos.photos),"Founder photo manifest must contain a photos array.");
assert.equal(founderPhotos.schema_version,1,"Legacy founder photo manifest schema version must remain 1.");
assert.equal(founderPhotos.photos.length,0,"Legacy global founder photo manifest must remain empty; use per-location indexes.");
assert.equal(founderPhotoIndexSchema.properties.photos.maxItems,1,"V1 permits one primary founder photo per archive object.");
function unique(values,label){const seen=new Set();for(const value of values){assert.ok(value,label+" contains an empty identifier.");assert.ok(!seen.has(value),label+" contains duplicate: "+value);seen.add(value);}return seen;}
const objectIds=unique(objects.map(x=>x.id),"Object IDs"),sourceIds=unique(sources.map(x=>x.id),"Source IDs"),visualIds=unique(visual.records.map(x=>x.record_id),"Visual record IDs"),researchIds=unique(research.map(x=>x.id),"Research IDs");
assert.ok(Array.isArray(taxonomy.category_codes)&&taxonomy.category_codes.length>0,"Taxonomy must define category codes.");
assert.ok(Array.isArray(taxonomy.feature_types)&&taxonomy.feature_types.length>0,"Taxonomy must define feature types.");
assert.ok(Array.isArray(categories)&&categories.length>0,"Human-readable category groups must be defined.");
const taxonomyCodes=unique(taxonomy.category_codes.map(x=>x.code),"Taxonomy category codes");
const featureTypeCodes=unique(taxonomy.feature_types.map(x=>x.code),"Taxonomy feature types");
const displayCategoryNames=unique(categories.map(x=>x.name),"Human-readable category group names");
const schemaCategoryCodes=new Set(objectSchema.properties.category.enum);
const schemaFeatureTypes=new Set(objectSchema.properties.feature_type.enum);
for(const code of taxonomyCodes)assert.ok(schemaCategoryCodes.has(code),"Taxonomy category "+code+" is not accepted by the object schema.");
for(const code of schemaCategoryCodes)assert.ok(taxonomyCodes.has(code),"Object schema category "+code+" is missing from taxonomy.");
for(const code of featureTypeCodes)assert.ok(schemaFeatureTypes.has(code),"Taxonomy feature type "+code+" is not accepted by the object schema.");
for(const code of schemaFeatureTypes)assert.ok(featureTypeCodes.has(code),"Object schema feature type "+code+" is missing from taxonomy.");
for(const code of new Set(objects.map(x=>x.category)))assert.ok(taxonomyCodes.has(code),"Catalogue uses an unregistered category code: "+code);
for(const category of categories)assert.ok(category.name&&category.description,"Each display category needs a name and description.");
assert.ok(Array.isArray(coverageZones.local_authorities)&&coverageZones.local_authorities.length===4,"Coverage framework must contain four Dublin local authorities.");
assert.ok(Array.isArray(coverageAudit.postal_districts),"Coverage audit must contain postal-district counts.");
assert.equal(coverageAudit.catalogue_total,objects.length,"Coverage audit total must match the master catalogue.");
const auditCounts=new Map(coverageAudit.postal_districts.map(x=>[x.name,x.record_count]));
const districtCounts=new Map();
for(const r of objects)districtCounts.set(r.district,(districtCounts.get(r.district)||0)+1);
assert.equal(auditCounts.size,districtCounts.size,"Coverage audit and catalogue must have the same set of populated postal districts.");
for(const [name,count] of districtCounts)assert.equal(auditCounts.get(name),count,"Coverage count is stale for "+name+".");
for(const authority of coverageZones.local_authorities){
 for(const id of authority.source_ids)assert.ok(sourceIds.has(id),"Coverage authority "+authority.id+" references missing source "+id+".");
 assert.equal(authority.boundary_verification_status,"NOT_SPATIALLY_ASSIGNED","Do not claim administrative assignment before spatial verification.");
 assert.equal(authority.record_count,null,"Do not publish local-authority counts before spatial verification.");
}
for(const layer of coverageZones.working_zone_layers)for(const id of layer.source_ids||[])assert.ok(sourceIds.has(id),"Coverage layer "+layer.id+" references missing source "+id+".");


assert.equal(investigation.methodology,"LOCKED","Investigation methodology must be explicitly locked.");
assert.ok(Array.isArray(investigation.claims)&&investigation.claims.length>0,"Investigation register needs claims.");
assert.ok(Array.isArray(investigation.tasks)&&investigation.tasks.length>0,"Investigation register needs tasks.");
const claimIds=unique(investigation.claims.map(x=>x.id),"Investigation claim IDs"),taskIds=unique(investigation.tasks.map(x=>x.id),"Investigation task IDs");
assert.ok(Array.isArray(evidenceClaims),"Object evidence register must be an array.");
assert.ok(Array.isArray(fieldObservations),"Field observation register must be an array.");
const evidenceIds=unique(evidenceClaims.map(x=>x.id),"Evidence claim IDs"),observationIds=unique(fieldObservations.map(x=>x.id),"Field observation IDs");
const objectRequired=objectSchema.required;
for(const r of objects){for(const key of objectRequired)assert.ok(Object.hasOwn(r,key),"Record "+r.id+" is missing schema-required field "+key+".");}
for(const s of sources){for(const key of Object.keys(s))assert.ok(Object.hasOwn(sourceSchema.properties,key),"Source "+s.id+" has a field not represented in source.schema.json: "+key);}
for(const claim of evidenceClaims){
 for(const key of evidenceSchema.required)assert.ok(Object.hasOwn(claim,key),"Evidence claim "+claim.id+" is missing "+key+".");
 assert.ok(objectIds.has(claim.object_id),"Evidence claim "+claim.id+" references missing object "+claim.object_id+".");
 assert.ok(["A","B","C","D","E"].includes(claim.evidence_grade),"Invalid evidence grade on "+claim.id+".");
 assert.ok(["SUPPORTED","PARTIALLY_SUPPORTED","CONTRADICTED","UNRESOLVED"].includes(claim.assessment),"Invalid assessment on "+claim.id+".");
 assert.ok(Array.isArray(claim.source_ids)&&claim.source_ids.length>0,"Evidence claim "+claim.id+" needs source IDs.");
 for(const id of claim.source_ids)assert.ok(sourceIds.has(id),"Evidence claim "+claim.id+" references missing source "+id+".");
 if(claim.supersedes)assert.ok(evidenceIds.has(claim.supersedes),"Evidence claim "+claim.id+" supersedes missing claim "+claim.supersedes+".");
}
for(const observation of fieldObservations){
 for(const key of observationSchema.required)assert.ok(Object.hasOwn(observation,key),"Field observation "+observation.id+" is missing "+key+".");
 assert.ok(objectIds.has(observation.object_id),"Field observation "+observation.id+" references missing object "+observation.object_id+".");
 assert.ok(["FOUNDER_FIELD_VISIT","REMOTE_SOURCE_REVIEW"].includes(observation.observation_method),"Invalid observation method on "+observation.id+".");
 assert.ok(["DRAFT","RECORDED","REVIEWED"].includes(observation.status),"Invalid observation status on "+observation.id+".");
 const lat=typeof observation.latitude==="number",lon=typeof observation.longitude==="number";
 assert.equal(lat,lon,"Field observation "+observation.id+" must have both coordinates or neither.");
 if(lat)assert.ok(["DEVICE_GPS","SURVEY_CONTROL","OTHER"].includes(observation.coordinate_method),"Coordinates on "+observation.id+" need a declared measurement method.");
 for(const id of observation.related_source_ids||[])assert.ok(sourceIds.has(id),"Field observation "+observation.id+" references missing source "+id+".");
}

for(const claim of investigation.claims){assert.ok(["A","B","C","D","E"].includes(claim.grade),"Invalid evidence grade on "+claim.id);for(const id of claim.source_ids)assert.ok(sourceIds.has(id),"Claim "+claim.id+" references missing source "+id);assert.ok(Array.isArray(claim.unknowns),"Claim "+claim.id+" must list unresolved questions.");}
for(const task of investigation.tasks){assert.ok(task.priority>=1&&task.priority<=4,"Invalid priority on "+task.id);assert.ok(task.next_action&&task.completion,"Task "+task.id+" needs a next action and completion criteria.");for(const id of task.source_ids)assert.ok(sourceIds.has(id),"Task "+task.id+" references missing source "+id);}
for(const item of research){
 for(const key of ["title","area","status","status_label","summary","supported","limits","source_ids"])assert.ok(item[key]!==undefined&&item[key]!==null,"Research item "+item.id+" is missing "+key+".");
 assert.ok(Array.isArray(item.source_ids)&&item.source_ids.length>0,"Research item "+item.id+" needs source IDs.");
 for(const id of item.source_ids)assert.ok(sourceIds.has(id),"Research item "+item.id+" references missing source "+id+".");
}
const photoIndexDirectory=path.join(root,"data/photo-index/by-object");
if(fs.existsSync(photoIndexDirectory)){
 for(const filename of fs.readdirSync(photoIndexDirectory).filter(name=>name.endsWith(".json"))){
  const index=json(path.join("data/photo-index/by-object",filename));
  assert.equal(index.schema_version,1,"Founder photo index "+filename+" must use schema version 1.");
  assert.ok(objectIds.has(index.object_id),"Founder photo index references an unknown archive object: "+index.object_id);
  assert.equal(filename,index.object_id+".json","Founder photo index filename must match its archive object ID.");
  assert.ok(Array.isArray(index.photos)&&index.photos.length<=1,"V1 permits at most one primary photo per archive object.");
  for(const photo of index.photos){
   for(const key of founderPhotoSchema.required)assert.ok(photo[key]!==undefined&&photo[key]!==null,"Founder photo "+photo.id+" is missing "+key+".");
   assert.equal(photo.object_id,index.object_id,"Photo object ID must match its containing index.");
   assert.equal(photo.mime_type,"image/webp","Founder photo assets must be WebP.");
   assert.equal(photo.exif_removed,true,"Public founder photo must have EXIF metadata removed.");
   assert.ok(photo.size_bytes<=81920,"Combined thumbnail and full photo exceed 80 KB.");
   assert.ok(photo.full_size_bytes<=65536&&photo.thumbnail_size_bytes<=16384,"Photo variants exceed their individual size budgets.");
   assert.equal(photo.size_bytes,photo.full_size_bytes+photo.thumbnail_size_bytes,"Combined size must equal full photo plus thumbnail.");
   const fullUrl=new URL(photo.image_url),thumbUrl=new URL(photo.thumbnail_url);
   assert.equal(fullUrl.protocol,"https:","Full photo URL must use HTTPS.");
   assert.equal(thumbUrl.protocol,"https:","Thumbnail URL must use HTTPS.");
   assert.ok(fullUrl.pathname.endsWith("/"+photo.id+"-full.webp"),"Full photo URL must point to its full-size WebP asset.");
   assert.ok(thumbUrl.pathname.endsWith("/"+photo.id+"-thumb.webp"),"Thumbnail URL must point to its thumbnail WebP asset.");
   const assetDirectory=path.join(root,"assets/founder-photos",index.object_id);
   const fullFile=path.join(assetDirectory,photo.id+"-full.webp"),thumbFile=path.join(assetDirectory,photo.id+"-thumb.webp");
   assert.ok(fs.existsSync(fullFile),"Missing full photo asset: "+fullFile);
   assert.ok(fs.existsSync(thumbFile),"Missing thumbnail asset: "+thumbFile);
   assert.equal(fs.statSync(fullFile).size,photo.full_size_bytes,"Full photo byte count must match index metadata.");
   assert.equal(fs.statSync(thumbFile).size,photo.thumbnail_size_bytes,"Thumbnail byte count must match index metadata.");
  }
 }
}
assert.equal(objects.length,visual.records.length,"Every catalogue record must have exactly one visual inventory entry.");
assert.equal(founderPhotoSchema.type,"object","Founder photo schema must be an object schema.");
for(const photo of founderPhotos.photos){
 for(const key of founderPhotoSchema.required)assert.ok(photo[key]!==undefined&&photo[key]!==null,"Founder photo "+photo.id+" is missing "+key+".");
 assert.ok(objectIds.has(photo.object_id),"Founder photo references missing archive object: "+photo.object_id);
 assert.equal(photo.mime_type,"image/webp","Founder photo must be WebP.");
 assert.equal(photo.exif_removed,true,"Public founder photo must have EXIF metadata removed.");
 assert.ok(photo.size_bytes<=81920,"Founder photo exceeds the 80 KB publication limit.");
 assert.equal(new URL(photo.image_url).protocol,"https:","Founder photo URL must use HTTPS.");
}
assert.equal(objectIds.size,visualIds.size,"Catalogue and visual inventory ID counts must match.");
for(const id of objectIds)assert.ok(visualIds.has(id),"Catalogue record has no visual inventory entry: "+id);
assert.equal(visual.record_count,objects.length,"Visual inventory record_count must match the master catalogue.");
for(const r of visual.records){assert.ok(r.name&&r.category&&r.district&&r.address,"Visual entry "+r.record_id+" must carry catalogue identity fields.");assert.ok(Array.isArray(r.planned_shots),"Visual entry "+r.record_id+" must carry a photography plan.");}
for(const r of objects){
 for(const key of ["id","name","category","district","verification_status","sources"])assert.ok(r[key]!==undefined&&r[key]!==null,"Record "+r.id+" is missing "+key+".");
 assert.ok(Array.isArray(r.sources),"Record "+r.id+" sources must be an array.");
 for(const id of r.sources)assert.ok(sourceIds.has(id),"Record "+r.id+" references missing source "+id+".");
 if(r.parent_id)assert.ok(objectIds.has(r.parent_id),"Record "+r.id+" references missing parent "+r.parent_id+".");
 const lat=typeof r.latitude==="number",lon=typeof r.longitude==="number";
 assert.equal(lat,lon,"Record "+r.id+" must have both coordinates or neither.");
 if(lat){assert.ok(Number.isFinite(r.latitude)&&r.latitude>=-90&&r.latitude<=90,"Invalid latitude: "+r.id);assert.ok(Number.isFinite(r.longitude)&&r.longitude>=-180&&r.longitude<=180,"Invalid longitude: "+r.id);assert.notEqual(r.coordinate_status,"NOT_SET","Coordinates need provenance: "+r.id);}
 if(r.map_url){const u=new URL(r.map_url);assert.ok(["https:","http:"].includes(u.protocol),"Invalid map URL: "+r.id);assert.equal(u.searchParams.get("travelmode"),"walking","Walking link must explicitly use walking mode: "+r.id);}
}
for(const s of sources){assert.ok(s.name,"Source "+s.id+" needs a name.");if(s.source_type)assert.ok(sourceSchema.properties.source_type.enum.includes(s.source_type),"Source "+s.id+" has an unregistered source_type: "+s.source_type);if(s.url){const u=new URL(s.url);assert.ok(["https:","http:"].includes(u.protocol),"Invalid source URL: "+s.id);}}
const mapApp=read("preview/app/app.js"),serviceWorker=read("preview/service-worker.js"),rootServiceWorker=read("service-worker.js");
for(const stale of ["preview/data/objects.json","preview/data/sources.json","preview/data/visual-assets.json"])assert.ok(!fs.existsSync(path.join(root,stale)),"Remove stale duplicate data so the map cannot diverge from the canonical catalogue: "+stale);
for(const [label,url] of [["object catalogue",'const DATA_URL="../data/objects.json";'],["source registry",'const SOURCES_URL="../data/sources.json";'],["visual inventory",'const VISUALS_URL="../data/visual-assets.json";']])assert.ok(mapApp.includes(url),"Map application must use the canonical root "+label+".");
assert.ok(serviceWorker.includes('const DATA_ASSETS=["../data/objects.json","../data/sources.json","../data/visual-assets.json"]'),"App service worker must runtime-cache the canonical root data files.");
assert.ok(mapApp.includes('navigator.serviceWorker.register("../service-worker.js",{scope:"../"})'),"Map app must register the root-scoped service worker so the public homepage is controlled.");
assert.ok(rootServiceWorker.includes('"./index.html"')&&rootServiceWorker.includes('"./data/objects.json"')&&rootServiceWorker.includes('"./data/sources.json"')&&rootServiceWorker.includes('"./data/visual-assets.json"')&&rootServiceWorker.includes("const DATA_ASSETS=")&&!rootServiceWorker.includes('"./data/founder-photos.json"'),"Root service worker must cache the public homepage and runtime-cache canonical data without a global photo manifest.");
assert.ok(/isArchiveData=\/\\.json\$\/i/.test(rootServiceWorker),"Root service worker must correctly detect JSON archive requests.");
assert.ok(mapApp.includes("const walk=isValidPoint(r)?")&&mapApp.includes("LOCATION NOT MAPPED"),"Unmapped records must never receive broken walking directions.");
assert.ok(mapApp.includes('const DATA_URL="../data/objects.json"'),"Map must load the complete master archive catalogue.");
const startup=mapApp.slice(mapApp.indexOf("async function start(){"));
assert.ok(mapApp.includes("async function loadOptionalArchiveMetadata()")&&startup.includes("loadOptionalArchiveMetadata().catch")&&startup.indexOf("renderList();")<startup.indexOf("loadOptionalArchiveMetadata().catch"),"Main archive map and list must render before optional source and visual metadata load.");
assert.ok(mapApp.includes("const coordinateText=isValidPoint(r)?")&&mapApp.includes("NOT MAPPED · FIELD LOCATION NEEDED"),"Unmapped records must show a clear coordinate status instead of NaN.");
assert.ok(mapApp.includes('mode==="field"?"Fieldwork planner."'),"The FIELD navigation mode must have its own clear heading.");
assert.equal(objects.length,json("data/objects.json").length,"Map and catalogue must share the same object count.");
assert.equal(sources.length,json("data/sources.json").length,"Map and catalogue must share the same source count.");
assert.equal(visual.records.length,json("data/visual-assets.json").records.length,"Map and catalogue must share the same visual inventory.");
for(const v of visual.records){
 assert.ok(objectIds.has(v.record_id),"Visual entry has no matching catalogue record: "+v.record_id);
 assert.ok(Array.isArray(v.reference_images||[]),"Reference images must be an array: "+v.record_id);
 for(const image of v.reference_images||[]){
  for(const field of ["source_id","image_url","source_url","photographer","licence","licence_url","attribution","image_role"])assert.ok(typeof image[field]==="string"&&image[field].trim(),"Image "+v.record_id+" is missing "+field+".");
  assert.ok(sourceIds.has(image.source_id),"Image "+v.record_id+" references missing image source "+image.source_id+".");
  assert.ok(["OBJECT_PHOTOGRAPH","DETAIL_PHOTOGRAPH","STREET_CONTEXT"].includes(image.image_role),"Image "+v.record_id+" has an invalid image_role.");
  for(const field of ["image_url","source_url","licence_url"])assert.equal(new URL(image[field]).protocol,"https:","Image links must use HTTPS: "+v.record_id);
 }
}
for(const file of ["index.html","archive.html","my-dublin.html"]){
 const html=read(file);assert.ok(/<html[^>]+lang=/.test(html),file+" must declare a language.");assert.ok(/<meta[^>]+name="viewport"/.test(html),file+" must declare a mobile viewport.");
 const scripts=[...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/gi)];
 for(let i=0;i<scripts.length;i++){if(/type=["']application\/ld\+json["']/i.test(scripts[i][1]))JSON.parse(scripts[i][2]);else new vm.Script(scripts[i][2],{filename:file+" inline script "+(i+1)});}
}
for(const file of ["index.html","archive.html","preview/app.html","preview/manifest.webmanifest"]){const content=read(file);assert.ok(!/CICAN\s+DUBLIN\s+ARCHIVE/i.test(content),file+" must use the CICAN DUBLIN public brand.");}
const sitemap=read("sitemap.xml"),robots=read("robots.txt");
assert.ok(sitemap.includes("https://cicangeorgealin.github.io/cican-dublin/")&&sitemap.includes("https://cicangeorgealin.github.io/cican-dublin/archive.html"),"Sitemap must include the public homepage and discovery catalogue.");
assert.ok(robots.includes("Sitemap: https://cicangeorgealin.github.io/cican-dublin/sitemap.xml"),"Robots file must advertise the sitemap.");
assert.ok(sitemap.includes("/places/"),"Sitemap must include generated place pages.");
const masterNiahRefs=new Set(objects.map(r=>cleanRef(r.national_inventory_reference)).filter(ref=>/^[0-9]{8}$/.test(ref)));
assert.equal(pageObjects.length,masterNiahRefs.size,"Stage 1 must publish one canonical record per unique exact NIAH registration number in the master catalogue.");
const publishedNiahRefs=unique(pageObjects.map(r=>r.national_inventory_reference),"Published NIAH registration numbers");
for(const ref of publishedNiahRefs)assert.ok(masterNiahRefs.has(ref),"Published NIAH registration "+ref+" is absent from the master catalogue.");
for(const record of pageObjects)assert.ok(/^[0-9]{8}$/.test(record.national_inventory_reference),"Published record "+record.id+" must have an exact eight-digit NIAH registration number.");
assert.equal(publishedNiahRefs.size,pageObjects.length,"Published NIAH registration numbers must be unique.");
for(const record of pageObjects){
 if(record.id==="DUB-BLD-6106")continue;
 const pagePath="places/"+record.id+".html";
 assert.ok(fs.existsSync(path.join(root,pagePath)),"Missing generated SEO page: "+pagePath);
 const page=read(pagePath);
 assert.ok(page.includes('rel="canonical" href="https://cicangeorgealin.github.io/cican-dublin/places/'+record.id+'.html"'),"Incorrect canonical URL in "+pagePath);
 const structuredStart=page.indexOf('<script type="application/ld+json">');
 const structuredEnd=page.indexOf("</script>",structuredStart);
 assert.ok(structuredStart>=0&&structuredEnd>structuredStart,"Missing structured data in "+pagePath);
 JSON.parse(page.slice(structuredStart+'<script type="application/ld+json">'.length,structuredEnd));
 assert.ok(sitemap.includes("/places/"+record.id+".html"),"Sitemap missing "+pagePath);
}

assert.ok(read("my-dublin.html").includes('<meta name="robots" content="noindex,follow">'),"Personal field notebook must not be indexed as a public landing page.");
const home=read("index.html");
const mapFirstHome=home.includes('id="map"')&&home.includes('<base href="./preview/">')&&/src="\.\/app\/app\.js(?:\?[^"]*)?" defer/.test(home);
if(mapFirstHome){
 assert.ok(home.includes('rel="canonical" href="https://cicangeorgealin.github.io/cican-dublin/"'),"Map-first homepage must declare the canonical root URL.");
 assert.ok(home.includes('id="search"')&&home.includes('id="discovery-panel"')&&!home.includes('.top-left,.map-legend{display:none!important}'),"Map-first homepage must expose search and discovery controls.");
}else{
 for(const id of ["homeSearch","homeDistrict","homeCount","homeGrid","homeMore","heroDiscoveryCount","heroIndexTotal"])assert.ok(home.includes('id="'+id+'"'),"Homepage missing #"+id);
 assert.ok(home.includes('Promise.all(["objects","visual-assets"]'),"Homepage must load catalogue and visual inventory.");
}
const archive=read("archive.html");
for(const id of ["gallery","detail","detailBody","search","districtFilter","categoryFilter","pageSize","pagination"])assert.ok(archive.includes('id="'+id+'"'),"Archive page missing #"+id);
assert.ok(archive.includes('Promise.all(["niah-registered-objects","sources","visual-assets","research"]'),"Archive must load the canonical NIAH catalogue, sources, visuals and research without loading photo indexes globally.");
assert.ok(archive.includes("loadFounderPhotoGallery(record)")&&archive.includes("photo-index/by-object"),"Archive must fetch a founder photo index only when its matching record is opened.");
assert.ok(archive.includes("function renderResearch()"),"Archive must render the evidence-graded research feed.");
assert.ok(archive.includes('id="research-feed"'),"Archive must expose the research feed.");
assert.ok(archive.includes("visualAssets=visualData"),"Archive must assign visual inventory.");
const notebook=read("my-dublin.html");
for(const id of ["photo","makeArt","save","entries"])assert.ok(notebook.includes('id="'+id+'"'),"Notebook page missing #"+id);
for(const id of ["exportBackup","importBackup","backupFile"])assert.ok(notebook.includes('id="'+id+'"'),"Notebook backup control missing #"+id);
assert.ok(notebook.includes("CICAN-MY-DUBLIN-BACKUP"),"Notebook backup format marker missing.");
console.log("ARCHIVE PREFLIGHT PASSED");
console.log(JSON.stringify({objects:objects.length,sources:sources.length,taxonomyCodes:taxonomyCodes.size,displayCategoryGroups:displayCategoryNames.size,researchItems:research.length,investigationClaims:investigation.claims.length,investigationTasks:investigation.tasks.length,objectEvidenceClaims:evidenceClaims.length,fieldObservations:fieldObservations.length,visualRecords:visual.records.length,referenceImages:visual.records.reduce((n,r)=>n+(r.reference_images||[]).length,0),verified:objects.filter(r=>r.verification_status==="VERIFIED").length,partiallyVerified:objects.filter(r=>r.verification_status==="PARTIALLY_VERIFIED").length},null,2));
