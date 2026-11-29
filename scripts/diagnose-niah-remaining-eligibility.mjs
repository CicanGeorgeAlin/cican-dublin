import fs from "node:fs/promises";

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
const authorityField = Object.keys(queue[0] || {}).find(k => k.toLowerCase().replace(/[^a-z0-9]/g,"") === "localauthority") || "LOCAL_AUTHORITY";\nconst authorityKey = value => clean(value).normalize("NFKD").replace(/[\\u0300-\\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");\nconst authorityNameForRow = row => authorities.find(a => authorityKey(a) === authorityKey(row[authorityField])) || "";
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
const report = {
  generated_at: new Date().toISOString(),
  queue_rows: queue.length,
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
  const authority = authorityNameForRow(row) || clean(row[authorityField]) || "(blank)";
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
