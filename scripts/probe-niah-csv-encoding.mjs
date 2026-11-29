import fs from "node:fs/promises";

const sourceUrl = "https://heritagedata.maps.arcgis.com/sharing/rest/content/items/69689ebd654e4a83af76fdb4648f8529/data";
const response = await fetch(sourceUrl, { headers: { "user-agent": "CICAN-Dublin-NIAH-Encoding-Probe/1.0" } });
if (!response.ok) throw new Error("Official NIAH CSV download failed: HTTP "+response.status);
const bytes = new Uint8Array(await response.arrayBuffer());
const text = new TextDecoder("windows-1252").decode(bytes);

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
  const headers=(rows.shift()||[]).map(x=>x.trim().replace(/^\uFEFF/,""));
  return rows.filter(r=>r.some(v=>v.trim())).map(r=>Object.fromEntries(headers.map((h,i)=>[h,r[i]??""])));
}
const rows=parseCsv(text);
const key=s=>String(s??"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
const headers=Object.keys(rows[0]||{});
const field=pattern=>headers.find(h=>pattern.test(key(h)));
const countyField=field(/^county$/);
const authorityField=field(/^localauthority$/);
const descriptionField=field(/^description$/);
const regField=field(/^regno$/);
const dublin=rows.filter(r=>String(r[countyField]??"").trim().toUpperCase()==="DUBLIN");
const authorities={};
let descriptionReplacementCharacters=0,allFieldReplacementCharacters=0,invalidRegNumbers=0;
for(const r of dublin){
  const a=String(r[authorityField]??"").trim()||"(blank)";
  authorities[a]=(authorities[a]||0)+1;
  descriptionReplacementCharacters+=(String(r[descriptionField]??"").match(/�/g)||[]).length;
  for(const v of Object.values(r)) allFieldReplacementCharacters+=(String(v??"").match(/�/g)||[]).length;
  if(!/^\d{8}$/.test(String(r[regField]??"").trim().replace(/\.0$/,""))) invalidRegNumbers++;
}
const report={
  generated_at:new Date().toISOString(),
  source_url:sourceUrl,
  content_type:response.headers.get("content-type"),
  byte_length:bytes.length,
  decoder:"windows-1252",
  source_rows:rows.length,
  dublin_county_rows:dublin.length,
  registration_field:regField,
  county_field:countyField,
  authority_field:authorityField,
  description_field:descriptionField,
  description_replacement_characters:descriptionReplacementCharacters,
  all_field_replacement_characters:allFieldReplacementCharacters,
  invalid_registration_numbers:invalidRegNumbers,
  authority_values:authorities,
  authority_values_normalized:Object.fromEntries(Object.entries(authorities).map(([a,n])=>[key(a),n]))
};
await fs.mkdir("audit",{recursive:true});
await fs.writeFile("audit/niah-csv-encoding-probe.json",JSON.stringify(report,null,2)+"\n");
const md=[
"# NIAH Official CSV Encoding Probe",
"",
"Research-only source decoding test. No production archive records were changed.",
"",
"- Content-Type: "+report.content_type,
"- Bytes: "+report.byte_length,
"- Decoder: Windows-1252",
"- Source rows: "+report.source_rows,
"- Dublin rows: "+report.dublin_county_rows,
"- Description replacement characters after decoding: "+report.description_replacement_characters,
"- Replacement characters across all fields: "+report.all_field_replacement_characters,
"- Invalid eight-digit registration numbers: "+report.invalid_registration_numbers,
"",
"## Local authority values",
"",
"| Raw official value | Count | Normalized key |",
"|---|---:|---|",
...Object.entries(authorities).map(([a,n])=>"| "+a+" | "+n+" | "+key(a)+" |"),
"",
"Do not change the production CSV decoder until this probe has been reviewed against the current source and existing audit."
];
await fs.writeFile("documentation/NIAH-CSV-ENCODING-PROBE.md",md.join("\n")+"\n");
console.log(JSON.stringify(report,null,2));
