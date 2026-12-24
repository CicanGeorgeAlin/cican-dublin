import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const app=fs.readFileSync("preview/app/app.js","utf8");
const records=JSON.parse(fs.readFileSync("data/objects.json","utf8"));

test("every archive object receives a Google Maps destination or search link",()=>{
  assert.match(app,/const googleMaps=/);
  assert.match(app,/\+walk\+googleMaps\+streetView/);
  const validator=app.match(/^const isValidPoint=.*;$/m)?.[0];
  const helper=app.match(/function googleMapsDestinationUrl\(r\)\{[^\n]*\}/)?.[0];
  assert.ok(validator,"coordinate validator must exist");
  assert.ok(helper,"Google Maps URL builder must exist");
  const context={};
  vm.createContext(context);
  vm.runInContext(validator+"\n"+helper+"\nglobalThis.buildUrl=googleMapsDestinationUrl;globalThis.validPoint=isValidPoint;",context);
  assert.equal(records.length,7655);
  let directions=0,searches=0;
  for(const record of records){
    const url=new URL(context.buildUrl(record));
    assert.equal(url.origin,"https://www.google.com");
    assert.equal(url.pathname,"/maps/"+(record.latitude!==null&&record.latitude!==""&&record.longitude!==null&&record.longitude!==""?"dir":"search")+"/");
    if(url.pathname.endsWith("/dir/")){
      directions++;
      assert.equal(url.searchParams.get("destination"),Number(record.latitude)+","+Number(record.longitude),record.id);
      assert.equal(url.searchParams.get("travelmode"),"walking",record.id);
    }else{
      searches++;
      assert.ok(url.searchParams.get("query"),record.id+" must have a name/address search fallback");
    }
  }
  assert.equal(directions,7636);
  assert.equal(searches,19);
});

test("Google Maps is separate from CICAN walking navigation and Street View",()=>{
  assert.match(app,/WALK THERE WITH CICAN/);
  assert.match(app,/OPEN STREET VIEW · GOOGLE MAPS/);
  assert.match(app,/OPEN DIRECTIONS · GOOGLE MAPS/);
  assert.match(app,/SEARCH GOOGLE MAPS · POSITION NEEDED/);
});
