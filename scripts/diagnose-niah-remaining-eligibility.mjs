import fs from "node:fs/promises";

function parseCsv(text) {
  const rows=[]; let row=[],field="",quoted=false;
  for(let i=0;i<text.length;i++){
    const c=text[i];
    if(quoted){if(c==='"'&&text[i+1]==='"'){field+='"';i++;}else if(c==='"')quoted=false;else field+=c;}
    else if(c==='"')quoted=true;
    else if(c===","){row.push(field);field="";}
    else if(c==="\n"){row.push(field.replace(/\r$/,""));rows.push(row);row=[];field="";}
    else field+=c;
  }
  if(field.length||row.length){row.push(field.replace(/\r$/,""));rows.push(row);}
  const headers=(rows.shift()||[]).map(x=>x.trim().replace(/^\uFEFF/,""));
  return rows.filter(r=>r.some(v=>v.trim())).map(r=>Object.fromEntries(headers.map((h,i)=>[h,r[i]??""])));
}

const queue = JSON.parse(await fs.readFile("audit/niah-dublin-missing-registrations.json", "utf8"));
const master = JSON.parse(await fs.readFile("data/objects.json", "utf8"));
const publicObjects = JSON.parse(await fs.readFile("data/niah-registered-objects.json", "utf8"));
const sources = JSON.parse(await fs.readFile("data/sources.json", "utf8"));
const authorities = [
  "Dublin City Council",
  "Fingal County Council",
  "South Dublin County Council",
  "Dún Laoghaire-Rathdown County Council"
];
const authorityField = "LOCAL_AUTHORITY�";
const required = ["REG_NO","ORIGINAL_TYPE","DESCRIPTION","DATEFROM","DATETO","RATING","ITM_E","ITM_N","LATITUDE","LONGITUDE","WEBSITE_LINK","COUNTY",authorityField];
const clean = value => String(value ?? "").trim();
const normalizeAddress = value => clean(value).normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase("en-IE").replace(/[^a-z0-9]+/g," ").trim();
const addressFor = row => [row.NUMBER,row.STREET1,row.STREET2,row.TOWN,row.TOWNLAND].map(clean).filter(Boolean).join(", ");
const districtFor = row => clean(row.TOWN || row.TOWNLAND || row.COUNTY);
const published = new Set([
  ...master.flatMap(item => clean(item.national_inventory_reference).match(/\b\d{8}\b/g) || []),
  ...publicObjects.map(item => clean(item.national_inventory_reference))
]);
const sourceIds = new Set(sources.map(source => source.id));
const addressKeys = new Set(master.map(item => normalizeAddress([item.address,item.district].join(" | "))).filter(Boolean));
const sourceUrl = "https://heritagedata.maps.arcgis.com/sharing/rest/content/items/69689ebd654e4a83af76fdb4648f8529/data";
const response = await fetch(sourceUrl, { headers: { "user-agent": "CICAN-Dublin-NIAH-Encoding-Diagnostic/1.0" } });
if (!response.ok) throw new Error("Official CSV encoding probe failed: HTTP "+response.status);
const sourceBytes = new Uint8Array(await response.arrayBuffer());
const utf8Text = new TextDecoder("utf-8").decode(sourceBytes);
const cp1252Text = new TextDecoder("windows-1252").decode(sourceBytes);
const utf8Rows = parseCsv(utf8Text);
const cp1252Rows = parseCsv(cp1252Text);
const findField = (rows, pattern) => Object.keys(rows[0]||{}).find(k=>pattern.test(k.toLowerCase().replace(/[^a-z0-9]/g,"")));
const utf8DescriptionField = findField(utf8Rows,/^description$/);
const cpDescriptionField = findField(cp1252Rows,/^description$/);
const cpAuthorityField = findField(cp1252Rows,/^localauthority$/);
const cpCountyField = findField(cp1252Rows,/^county$/);
const cpDublinRows = cp1252Rows.filter(row=>clean(row[cpCountyField]).toUpperCase()==="DUBLIN");
const normalizedAuthority = value=>clean(value).normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
const authorityValueCounts = {};
for(const row of cpDublinRows){const v=clean(row[cpAuthorityField])||"(blank)";authorityValueCounts[v]=(authorityValueCounts[v]||0)+1;}
const countReplacement = (rows,field)=>rows.reduce((n,row)=>n+(clean(row[field]).match(/�/g)||[]).length,0);

const report = {
  generated_at: new Date().toISOString(),
  queue_rows: queue.length,
  source_encoding_probe: { content_type: response.headers.get("content-type"), byte_length: sourceBytes.length, utf8_description_replacement_characters: countReplacement(utf8Rows,utf8DescriptionField), windows1252_description_replacement_characters: countReplacement(cp1252Rows,cpDescriptionField), utf8_dublin_rows: utf8Rows.filter(row=>clean(row[findField(utf8Rows,/^county$/)]).toUpperCase()==="DUBLIN").length, windows1252_dublin_rows: cpDublinRows.length, windows1252_authority_field: cpAuthorityField, windows1252_authority_values: authorityValueCounts, normalized_authority_values: Object.fromEntries(Object.entries(authorityValueCounts).map(([k,v])=>[normalizedAuthority(k),v])) },
  summary: {},
  by_authority: {},
  unrecognized_authorities: {},
  examples: {}
};
const reasons = ["missing_required","replacement_character","invalid_registration_format","county_not_dublin","authority_not_recognized","invalid_link","invalid_coordinates","already_published","source_id_exists","no_address","address_collision_existing","valid_before_address_checks"];
for (const authority of authorities) {
  report.by_authority[authority] = { queue_rows: 0, ...Object.fromEntries(reasons.map(r=>[r,0])) };
  report.examples[authority] = {};
}
const sample = (authority,reason,row) => {
  report.examples[authority] ||= {};
  const arr = report.examples[authority][reason] ||= [];
  if (arr.length < 5) arr.push({
    registration: clean(row.REG_NO),
    county: clean(row.COUNTY),
    local_authority: clean(row[authorityField]),
    name: clean(row.NAME),
    original_type: clean(row.ORIGINAL_TYPE),
    address: addressFor(row),
    replacement_fields: required.filter(field=>clean(row[field]).includes("�"))
  });
};
const totalReasons = Object.fromEntries(reasons.map(r=>[r,0]));
for (const row of queue) {
  const authority = clean(row[authorityField]) || "(blank)";
  let d = report.by_authority[authority];
  if (!d) {
    report.unrecognized_authorities[authority] ||= { queue_rows: 0, ...Object.fromEntries(reasons.map(r=>[r,0])), sample: [] };
    report.unrecognized_authorities[authority].queue_rows++;
    if (report.unrecognized_authorities[authority].sample.length < 5) report.unrecognized_authorities[authority].sample.push({ registration: clean(row.REG_NO), county: clean(row.COUNTY), local_authority: authority, name: clean(row.NAME) });
    d = report.unrecognized_authorities[authority];
  }
  d.queue_rows++;
  const reg = clean(row.REG_NO);
  const missing = required.filter(field=>!clean(row[field]));
  if (missing.length) { d.missing_required++; totalReasons.missing_required++; sample(authority,"missing_required",row); }
  const replacements = required.filter(field=>clean(row[field]).includes("�"));
  if (replacements.length) { d.replacement_character++; totalReasons.replacement_character++; sample(authority,"replacement_character",row); }
  if (!/^\d{8}$/.test(reg)) { d.invalid_registration_format++; totalReasons.invalid_registration_format++; sample(authority,"invalid_registration_format",row); }
  if (clean(row.COUNTY).toUpperCase()!=="DUBLIN") { d.county_not_dublin++; totalReasons.county_not_dublin++; sample(authority,"county_not_dublin",row); }
  if (!authorities.includes(authority)) { d.authority_not_recognized++; totalReasons.authority_not_recognized++; sample(authority,"authority_not_recognized",row); }
  let linkValid=false;
  try { const u=new URL(clean(row.WEBSITE_LINK)); linkValid=u.protocol==="https:"&&u.hostname==="www.buildingsofireland.ie"&&u.searchParams.get("regno")===reg; } catch {}
  if (!linkValid) { d.invalid_link++; totalReasons.invalid_link++; sample(authority,"invalid_link",row); }
  const lat=Number(row.LATITUDE),lon=Number(row.LONGITUDE),e=Number(row.ITM_E),n=Number(row.ITM_N);
  if (![lat,lon,e,n].every(Number.isFinite)||lat<51||lat>56||lon< -11||lon> -5||e<=0||e>900000||n<=0||n>900000) { d.invalid_coordinates++; totalReasons.invalid_coordinates++; sample(authority,"invalid_coordinates",row); }
  if (published.has(reg)) { d.already_published++; totalReasons.already_published++; sample(authority,"already_published",row); }
  if (sourceIds.has("NIAH-"+reg)) { d.source_id_exists++; totalReasons.source_id_exists++; sample(authority,"source_id_exists",row); }
  if (!clean(row.STREET1)&&!clean(row.TOWN)&&!clean(row.TOWNLAND)&&!clean(row.NUMBER)) { d.no_address++; totalReasons.no_address++; sample(authority,"no_address",row); }
  const addressKey=normalizeAddress([addressFor(row),districtFor(row),authority].join(" | "));
  if (addressKey&&addressKeys.has(addressKey)) { d.address_collision_existing++; totalReasons.address_collision_existing++; sample(authority,"address_collision_existing",row); }
  const valid = !missing.length&&!replacements.length&&/^\d{8}$/.test(reg)&&clean(row.COUNTY).toUpperCase()==="DUBLIN"&&authorities.includes(authority)&&linkValid&&[lat,lon,e,n].every(Number.isFinite)&&lat>=51&&lat<=56&&lon>= -11&&lon<= -5&&e>0&&e<=900000&&n>0&&n<=900000;
  if (valid&&!published.has(reg)) { d.valid_before_address_checks++; totalReasons.valid_before_address_checks++; if (report.examples[authority]) sample(authority,"valid_before_address_checks",row); }
}
report.summary=totalReasons;
report.total_eligible_before_address_checks=totalReasons.valid_before_address_checks;
await fs.writeFile("audit/niah-remaining-eligibility-diagnostic.json",JSON.stringify(report,null,2)+"\n");
const lines=[
"# CICAN Dublin — Remaining NIAH Eligibility Diagnostic",
"",
"Research-only diagnostic. This report does not publish or alter any archive records.",
"",
"- Queue rows: "+report.queue_rows,
"- Potentially valid before publication/address collision checks: "+report.total_eligible_before_address_checks,
"",
"## Reason counts (overlapping reasons; one row may have several)",
"",
"| Reason | Count |",
"|---|---:|",
...reasons.map(r=>"| "+r+" | "+report.summary[r]+" |"),
"",
"## By local authority",
"",
"| Authority | Queue rows | Potentially valid | Missing required | Replacement characters | Invalid registration | Invalid link | Invalid coordinates | No address |",
"|---|---:|---:|---:|---:|---:|---:|---:|---:|",
...authorities.map(a=>{const d=report.by_authority[a];return "| "+a+" | "+d.queue_rows+" | "+d.valid_before_address_checks+" | "+d.missing_required+" | "+d.replacement_character+" | "+d.invalid_registration_format+" | "+d.invalid_link+" | "+d.invalid_coordinates+" | "+d.no_address+" |";}),
"",
"All raw official values remain preserved in the underlying source queue. Any corrections require a documented source check; this diagnostic makes no automatic repairs."
];
await fs.writeFile("documentation/NIAH-REMAINING-ELIGIBILITY-DIAGNOSTIC.md",lines.join("\n")+"\n");
console.log(JSON.stringify({queueRows:report.queue_rows,summary:report.summary,byAuthority:report.by_authority},null,2));
