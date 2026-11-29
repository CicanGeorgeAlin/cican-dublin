import fs from "node:fs/promises";

const SOURCE_URL = "https://heritagedata.maps.arcgis.com/sharing/rest/content/items/69689ebd654e4a83af76fdb4648f8529/data";
const DATE = "2026-11-29";
const clean = value => String(value ?? "").trim();
const key = value => clean(value).normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
const validIrelandPoint = (lat,lon,e,n) => Number.isFinite(lat)&&Number.isFinite(lon)&&Number.isFinite(e)&&Number.isFinite(n)&&lat>=51&&lat<=56&&lon>=-11&&lon<=-5&&e>0&&e<=900000&&n>0&&n<=900000;

function parseCsv(input) {
  const rows=[]; let row=[],field="",quoted=false;
  for(let i=0;i<input.length;i++){
    const c=input[i];
    if(quoted){if(c==='"'&&input[i+1]==='"'){field+='"';i++;}else if(c==='"')quoted=false;else field+=c;}
    else if(c==='"')quoted=true;
    else if(c===","){row.push(field);field="";}
    else if(c==="\n"){row.push(field.replace(/\r$/,""));rows.push(row);row=[];field="";}
    else field+=c;
  }
  if(field.length||row.length){row.push(field.replace(/\r$/,""));rows.push(row);}
  const headers=(rows.shift()||[]).map(value=>value.trim().replace(/^\uFEFF/,""));
  return rows.filter(values=>values.some(value=>value.trim())).map(values=>Object.fromEntries(headers.map((header,index)=>[header,values[index]??""])));
}

console.log("Downloading the official NIAH CSV and decoding Windows-1252...");
const response=await fetch(SOURCE_URL,{headers:{"user-agent":"CICAN-Dublin-NIAH-Coordinate-Reconciliation/1.0"}});
if(!response.ok)throw new Error("Official NIAH CSV download failed: HTTP "+response.status);
const bytes=new Uint8Array(await response.arrayBuffer());
const csv=new TextDecoder("windows-1252").decode(bytes);
const rows=parseCsv(csv);
const headers=Object.keys(rows[0]||{});
const field=name=>headers.find(header=>key(header)===key(name));
const fields={
  reg:field("REG_NO"),county:field("COUNTY"),authority:field("LOCAL_AUTHORITY"),
  latitude:field("LATITUDE"),longitude:field("LONGITUDE"),itmE:field("ITM_E"),itmN:field("ITM_N")
};
for(const [name,value] of Object.entries(fields))if(!value)throw new Error("Required official CSV field missing: "+name);
const officialByReg=new Map();
for(const row of rows){
  const reg=clean(row[fields.reg]).replace(/\.0$/,"");
  if(!/^\d{8}$/.test(reg)||clean(row[fields.county]).toUpperCase()!=="DUBLIN")continue;
  const point={
    latitude:Number(row[fields.latitude]),longitude:Number(row[fields.longitude]),
    itm_e:Number(row[fields.itmE]),itm_n:Number(row[fields.itmN]),
    authority:clean(row[fields.authority])
  };
  if(validIrelandPoint(point.latitude,point.longitude,point.itm_e,point.itm_n))officialByReg.set(reg,point);
}
const master=JSON.parse(await fs.readFile("data/objects.json","utf8"));
const publicObjects=JSON.parse(await fs.readFile("data/niah-registered-objects.json","utf8"));
const coverage=JSON.parse(await fs.readFile("data/coverage-audit.json","utf8"));
const masterById=new Map(master.map(row=>[row.id,row]));
const updates=[];
const unresolved=[];
const updateOne=(row,collection)=>{
  const reg=clean(row.national_inventory_reference);
  const lat=Number(row.latitude),lon=Number(row.longitude);
  if(validIrelandPoint(lat,lon,Number(row.itm_e),Number(row.itm_n)))return false;
  const official=officialByReg.get(reg);
  if(!official){unresolved.push({id:row.id,registration:reg,name:row.name,reason:"No valid Ireland coordinate tuple found for this registration in the official NIAH CSV."});return false;}
  const previous={latitude:row.latitude??null,longitude:row.longitude??null,itm_e:row.itm_e??null,itm_n:row.itm_n??null};
  row.latitude=official.latitude;
  row.longitude=official.longitude;
  row.itm_e=official.itm_e;
  row.itm_n=official.itm_n;
  row.coordinate_source_id="SRC-NIAH-NATIONAL-DATASET";
  row.coordinate_provenance="OFFICIAL_NIAH_CSV_RECONCILIATION";
  row.coordinate_verification_status="SOURCE_DERIVED_NOT_FIELD_VERIFIED";
  row.coordinate_note="Coordinates restored from the official NIAH national CSV on "+DATE+" after the legacy record was found to have missing or invalid map coordinates. These are source-derived positions, not founder GPS fixes.";
  row.sources=Array.isArray(row.sources)?row.sources:[];
  if(!row.sources.includes("SRC-NIAH-NATIONAL-DATASET"))row.sources.push("SRC-NIAH-NATIONAL-DATASET");
  updates.push({id:row.id,registration:reg,name:row.name,authority:official.authority,previous,restored:{latitude:row.latitude,longitude:row.longitude,itm_e:row.itm_e,itm_n:row.itm_n},collection});
  return true;
};
for(const row of publicObjects){
  const changed=updateOne(row,"public_niah");
  if(changed){
    const masterRow=masterById.get(row.id);
    if(masterRow)updateOne(masterRow,"master");
  }
}
const remainingInvalid=publicObjects.filter(row=>!validIrelandPoint(Number(row.latitude),Number(row.longitude),Number(row.itm_e),Number(row.itm_n)));
const report={
  generated_at:new Date().toISOString(),
  source_url:SOURCE_URL,
  source_encoding:"windows-1252",
  source_byte_length:bytes.length,
  source_rows:rows.length,
  official_dublin_registration_rows:officialByReg.size,
  public_niah_records:publicObjects.length,
  coordinate_records_restored:updates.filter(row=>row.collection==="public_niah").length,
  unresolved_public_niah_records:remainingInvalid.length,
  unresolved,
  updates
};
if(updates.length){
  await fs.writeFile("data/objects.json",JSON.stringify(master,null,2)+"\n");
  await fs.writeFile("data/niah-registered-objects.json",JSON.stringify(publicObjects,null,2)+"\n");
}
coverage.methodology.push("On "+DATE+", "+updates.filter(row=>row.collection==="public_niah").length+" legacy public NIAH records with missing or invalid coordinates were reconciled against the official national CSV. Coordinates were restored only where the source supplied a complete valid latitude/longitude/ITM tuple within Ireland. The values remain source-derived and are not represented as field-verified GPS measurements.");
coverage.administrative_assignment_note += " A separate coordinate-reconciliation pass restored legacy missing map positions from the official NIAH CSV where valid source coordinates existed; this does not spatially assign local-authority boundaries.";
await fs.writeFile("data/coverage-audit.json",JSON.stringify(coverage,null,2)+"\n");
await fs.mkdir("audit",{recursive:true});
await fs.writeFile("audit/niah-coordinate-reconciliation.json",JSON.stringify(report,null,2)+"\n");
console.log(JSON.stringify({sourceRows:rows.length,officialDublinRows:officialByReg.size,publicNiah:publicObjects.length,restored:report.coordinate_records_restored,unresolved:remainingInvalid.length,unresolvedExamples:unresolved.slice(0,20)},null,2));
if(remainingInvalid.length)console.warn("Some NIAH records still lack valid source-derived map coordinates; see audit/niah-coordinate-reconciliation.json.");
