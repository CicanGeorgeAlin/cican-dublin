import fs from "node:fs/promises";

const files=["data/objects.json","data/niah-registered-objects.json"];
const sourceId="SRC-NIAH-NATIONAL-DATASET";
const expectedPublicCount=7535;
const summary={source_id:sourceId,files:{},total_marked:0};
for(const file of files){
  const rows=JSON.parse(await fs.readFile(file,"utf8"));
  let changed=0,eligible=0;
  for(const row of rows){
    if(row.coordinate_provenance!=="OFFICIAL_NIAH_CSV_RECONCILIATION"||row.coordinate_source_id!==sourceId)continue;
    eligible++;
    const lat=Number(row.latitude),lon=Number(row.longitude);
    if(!Number.isFinite(lat)||!Number.isFinite(lon)||lat<51||lat>56||lon< -11||lon> -5)throw new Error("Cannot mark invalid source-derived coordinate as SOURCE_DERIVED: "+row.id);
    if(row.coordinate_status!=="SOURCE_DERIVED"||row.coordinate_source!==sourceId){
      row.coordinate_status="SOURCE_DERIVED";
      row.coordinate_source=sourceId;
      changed++;
    }
  }
  if(file==="data/niah-registered-objects.json"&&eligible!==expectedPublicCount)throw new Error("Expected "+expectedPublicCount+" reconciled public NIAH records, found "+eligible);
  await fs.writeFile(file,JSON.stringify(rows,null,2)+"\n");
  summary.files[file]={records:rows.length,eligible,changed};
  summary.total_marked+=changed;
}
await fs.mkdir("audit",{recursive:true});
await fs.writeFile("audit/niah-coordinate-status-migration.json",JSON.stringify({...summary,generated_at:new Date().toISOString()},null,2)+"\n");
console.log(JSON.stringify(summary,null,2));
