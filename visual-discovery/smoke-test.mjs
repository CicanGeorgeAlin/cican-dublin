import assert from "node:assert/strict";

const niah = "https://services-eu1.arcgis.com/HyjXgkV6KGMSF3jt/ArcGIS/rest/services/NIAHBuildingsOpenData/FeatureServer/0/query";

async function getJson(url, label) {
  let lastError;
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const response = await fetch(url, {
        headers: {
          "Accept": "application/json",
          "User-Agent": "CICAN-Dublin-Visual-Discovery/1.0 (https://github.com/CicanGeorgeAlin/cican-dublin)"
        },
        signal: AbortSignal.timeout(20000)
      });
      if ([429, 500, 502, 503, 504].includes(response.status)) {
        throw new Error(label + " temporary HTTP " + response.status);
      }
      assert.equal(response.ok, true, label + " HTTP " + response.status);
      const data = await response.json();
      const transient = ["cirrussearch-too-busy-error", "maxlag"].includes(data.error?.code);
      if (transient) throw new Error(label + " temporary API response: " + data.error.code);
      assert.equal(Boolean(data.error), false, label + " API error: " + JSON.stringify(data.error));
      return data;
    } catch (error) {
      lastError = error;
      if (attempt === 3) break;
      await new Promise(resolve => setTimeout(resolve, 800 * (2 ** attempt)));
    }
  }
  throw lastError;
}

const countUrl = new URL(niah);
countUrl.search = new URLSearchParams({
  where: "COUNTY = 'Dublin'",
  returnCountOnly: "true",
  f: "json"
});
const countData = await getJson(countUrl, "NIAH count");
assert.ok(Number.isInteger(countData.count) && countData.count > 0, "NIAH returned no Dublin records");

const sampleUrl = new URL(niah);
sampleUrl.search = new URLSearchParams({
  where: "COUNTY = 'Dublin'",
  outFields: "OBJECTID_1,REG_NO,NAME,NUMBER,STREET1,STREET2,TOWN,TOWNLAND,COUNTY,LOCAL_AUTHORITY_,LATITUDE,LONGITUDE,IMAGE_LINK,WEBSITE_LINK",
  returnGeometry: "false",
  orderByFields: "OBJECTID_1 ASC",
  resultRecordCount: "1",
  f: "json"
});
const sampleData = await getJson(sampleUrl, "NIAH sample");
assert.ok(Array.isArray(sampleData.features) && sampleData.features.length === 1, "NIAH sample query returned no feature");
const sample = sampleData.features[0].attributes;
assert.ok(sample.OBJECTID_1 !== undefined, "NIAH sample is missing OBJECTID_1");

const commonsUrl = new URL("https://commons.wikimedia.org/w/api.php");
commonsUrl.search = new URLSearchParams({
  action: "query",
  generator: "search",
  gsrsearch: "Dublin Ireland",
  gsrnamespace: "6",
  gsrlimit: "3",
  prop: "imageinfo",
  iiprop: "url|extmetadata",
  iiurlwidth: "320",
  format: "json",
  origin: "*"
});
const commonsData = await getJson(commonsUrl, "Wikimedia Commons");
assert.ok(commonsData.query && typeof commonsData.query.pages === "object", "Commons returned an unexpected search response");

console.log(JSON.stringify({
  ok: true,
  niahDublinRecords: countData.count,
  niahSample: { registration: sample.REG_NO, name: sample.NAME, county: sample.COUNTY },
  commonsCandidates: Object.keys(commonsData.query.pages).length,
  checks: ["NIAH count", "NIAH sample", "Wikimedia Commons search"]
}, null, 2));
