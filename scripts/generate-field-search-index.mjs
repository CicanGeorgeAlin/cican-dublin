import fs from "node:fs/promises";
import path from "node:path";

const input=process.argv[2]||"data/objects.json";
const output=process.argv[3]||"data/field-search-index.json";
const rows=JSON.parse(await fs.readFile(input,"utf8"));
if(!Array.isArray(rows))throw new Error("Master catalogue must be a JSON array.");
const seen=new Set();
const fields=[
  "id","name","address","district","national_inventory_reference",
  "local_authority","county","townland","latitude","longitude",
  "coordinate_status","coordinate_source","coordinate_role"
];
const index=rows.map((row,i)=>{
  if(!row||typeof row!=="object"||typeof row.id!=="string"||!row.id.trim())throw new Error("Invalid archive ID at catalogue row "+i);
  if(seen.has(row.id))throw new Error("Duplicate archive ID in field search index: "+row.id);
  seen.add(row.id);
  const compact={};
  for(const field of fields){
    const value=row[field];
    compact[field]=value===undefined||value===""?null:value;
  }
  if(typeof compact.name!=="string")compact.name="";
  return compact;
});
await fs.mkdir(path.dirname(output),{recursive:true});
await fs.writeFile(output,JSON.stringify(index)+"\n");
const bytes=(await fs.stat(output)).size;
console.log(JSON.stringify({source:input,output,records:index.length,bytes,fields},null,2));
