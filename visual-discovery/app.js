(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const DB_NAME = "cican-auto-visual-discovery-v1";
  const STORE_NAME = "state";
  const SERVICE = "https://services-eu1.arcgis.com/HyjXgkV6KGMSF3jt/ArcGIS/rest/services/NIAHBuildingsOpenData/FeatureServer/0/query";
  const FIELDS = "OBJECTID_1,REG_NO,NAME,NUMBER,STREET1,STREET2,TOWN,TOWNLAND,COUNTY,LOCAL_AUTHORITY_,LATITUDE,LONGITUDE,IMAGE_LINK,WEBSITE_LINK";

  let db = null;
  let records = [];
  let cursor = 0;
  let running = false;
  let found = 0;
  let done = 0;
  let results = [];
  let timer = null;

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const clean = (value) => String(value ?? "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);

  function log(message) {
    $("log").textContent = (message + "\n" + $("log").textContent).slice(0, 6000);
  }

  function setStatus(message, kind = "") {
    $("status").textContent = message;
    $("status").className = "status " + kind;
  }

  function openDatabase() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains(STORE_NAME)) {
          request.result.createObjectStore(STORE_NAME);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  function readState(key) {
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, "readonly");
      const request = transaction.objectStore(STORE_NAME).get(key);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  function writeState(key, value) {
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, "readwrite");
      transaction.objectStore(STORE_NAME).put(value, key);
      transaction.oncomplete = resolve;
      transaction.onerror = () => reject(transaction.error);
    });
  }

  async function arcgis(parameters) {
    const url = new URL(SERVICE);
    Object.entries({ ...parameters, f: "json" }).forEach(([key, value]) => {
      url.searchParams.set(key, String(value));
    });
    const response = await fetch(url);
    if (!response.ok) throw new Error("Official NIAH service HTTP " + response.status);
    const data = await response.json();
    if (data.error) throw new Error(data.error.message || "NIAH service error");
    return data;
  }

  function normalise(feature) {
    const attributes = feature.attributes || {};
    return {
      id: "NIAH-" + String(attributes.REG_NO ?? attributes.OBJECTID_1),
      registration: attributes.REG_NO,
      name: clean(attributes.NAME) || "Unnamed NIAH building",
      address: [attributes.NUMBER, attributes.STREET1, attributes.STREET2, attributes.TOWN, attributes.TOWNLAND]
        .filter(Boolean).map(clean).join(", "),
      town: clean(attributes.TOWN || attributes.TOWNLAND || "Dublin"),
      authority: clean(attributes.LOCAL_AUTHORITY_),
      lat: Number(attributes.LATITUDE) || null,
      lng: Number(attributes.LONGITUDE) || null,
      officialImage: clean(attributes.IMAGE_LINK),
      officialPage: clean(attributes.WEBSITE_LINK),
      objectId: attributes.OBJECTID_1
    };
  }

  async function commonsSearch(record) {
    const query = [record.name, record.town].filter(Boolean).join(" ");
    const parameters = new URLSearchParams({
      action: "query",
      generator: "search",
      gsrsearch: query,
      gsrnamespace: "6",
      gsrlimit: "5",
      prop: "imageinfo",
      iiprop: "url|extmetadata",
      iiurlwidth: "600",
      format: "json",
      origin: "*"
    });
    const response = await fetch("https://commons.wikimedia.org/w/api.php?" + parameters.toString());
    if (!response.ok) throw new Error("Wikimedia Commons HTTP " + response.status);
    const data = await response.json();
    if (data.error) throw new Error(data.error.info || "Wikimedia Commons API error");
    return Object.values(data.query?.pages || {}).map((page) => {
      const imageInfo = page.imageinfo?.[0] || {};
      const metadata = imageInfo.extmetadata || {};
      const metadataValue = (key) => clean(metadata[key]?.value || "");
      return {
        title: page.title || "",
        pageUrl: imageInfo.descriptionurl || "",
        imageUrl: imageInfo.url || "",
        thumbUrl: imageInfo.thumburl || imageInfo.url || "",
        license: metadataValue("LicenseShortName") || "Not stated",
        licenseUrl: metadataValue("LicenseUrl"),
        creator: metadataValue("Artist") || "Not stated",
        credit: metadataValue("Credit"),
        date: metadataValue("DateTimeOriginal") || metadataValue("DateTime"),
        description: metadataValue("ImageDescription"),
        width: imageInfo.width || null,
        height: imageInfo.height || null
      };
    }).filter((image) => image.imageUrl);
  }

  function scoreMatch(record, image) {
    const text = (image.title + " " + image.description).toLowerCase();
    const words = (record.name + " " + record.town).toLowerCase()
      .split(/[^a-z0-9]+/).filter((word) => word.length > 3);
    return words.reduce((score, word) => score + (text.includes(word) ? 1 : 0), 0);
  }

  async function saveProgress() {
    await writeState("progress", {
      version: 1,
      cursor,
      done,
      found,
      results,
      running,
      updated: new Date().toISOString()
    });
  }

  function renderResults() {
    const recent = results.slice(-24).reverse();
    if (!recent.length) {
      $("results").innerHTML = '<div class="empty">No candidates yet. The engine will add results automatically as it searches.</div>';
      return;
    }

    $("results").innerHTML = recent.map((result) => {
      const record = result.archive;
      const image = result.candidates[0];
      const mapUrl = record.lat && record.lng
        ? "https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=" + record.lat + "," + record.lng
        : "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(record.name + " " + record.address + " Dublin");
      const officialLink = record.officialImage
        ? '<div class="meta"><a href="' + escapeHtml(record.officialImage) + '" target="_blank" rel="noopener">OPEN OFFICIAL NIAH IMAGE REFERENCE ↗</a></div>'
        : "";
      return '<article class="card">' +
        '<img loading="lazy" src="' + escapeHtml(image.thumbUrl) + '" alt="">' +
        '<div class="body">' +
        '<h3>' + escapeHtml(record.name) + '</h3>' +
        '<div class="meta">' + escapeHtml(record.id) + " · " + escapeHtml(record.address || record.town) + '</div>' +
        '<div class="pill warn">POSSIBLE MATCH · NOT VERIFIED</div>' +
        '<div class="meta">' + result.candidates.length + " candidate image(s) · " + escapeHtml(image.license) + '</div>' +
        '<a href="' + escapeHtml(image.pageUrl) + '" target="_blank" rel="noopener">OPEN IMAGE SOURCE & LICENCE ↗</a>' +
        '<div class="meta"><a href="' + escapeHtml(mapUrl) + '" target="_blank" rel="noopener">COMPARE LOCATION IN GOOGLE MAPS ↗</a></div>' +
        officialLink +
        '</div></article>';
    }).join("");
  }

  function updateInterface() {
    $("done").textContent = done;
    $("found").textContent = found;
    $("left").textContent = Math.max(0, records.length - cursor);
    $("progress").style.width = (records.length ? Math.min(100, cursor / records.length * 100) : 0) + "%";
    $("shown").textContent = Math.min(results.length, 24) + " locations";
    $("pause").disabled = !running;
    $("resume").disabled = running || !records.length || cursor >= records.length;
    $("start").disabled = running || records.length > 0;
    $("state").textContent = running ? "RUNNING" : (records.length ? (cursor >= records.length ? "COMPLETE" : "PAUSED") : "READY");
    renderResults();
  }

  async function preflight() {
    setStatus("TEST 1/2 · Checking the official NIAH Dublin inventory…");
    const countData = await arcgis({ where: "COUNTY = 'Dublin'", returnCountOnly: "true" });
    if (!Number.isFinite(Number(countData.count)) || Number(countData.count) < 1) {
      throw new Error("NIAH returned no Dublin records. The county filter or official service needs checking.");
    }
    setStatus("TEST 2/2 · Checking Wikimedia Commons image search…");
    await commonsSearch({ name: "Dublin", town: "Ireland" });
    setStatus("Both source connections responded. Preparing the automatic scan…", "good");
  }

  async function loadInventory() {
    setStatus("Connecting to the official National Inventory of Architectural Heritage…");
    const countData = await arcgis({ where: "COUNTY = 'Dublin'", returnCountOnly: "true" });
    const total = Number(countData.count || 0);
    if (!total) throw new Error("The official Dublin query returned no records.");
    $("total").textContent = total;

    const cached = await readState("inventory");
    if (Array.isArray(cached) && cached.length === total) {
      records = cached;
      log("Restored " + records.length + " official Dublin NIAH records from local cache.");
    } else {
      records = [];
      for (let offset = 0; offset < total; offset += 1000) {
        const page = await arcgis({
          where: "COUNTY = 'Dublin'",
          outFields: FIELDS,
          returnGeometry: "false",
          orderByFields: "OBJECTID_1 ASC",
          resultOffset: offset,
          resultRecordCount: 1000
        });
        const features = page.features || [];
        if (!features.length && offset === 0) throw new Error("NIAH count succeeded but the first inventory page was empty.");
        records.push(...features.map(normalise));
        setStatus("Loading official inventory: " + records.length + " / " + total);
        await sleep(200);
      }
      await writeState("inventory", records);
      log("Loaded " + records.length + " NIAH buildings from the official Irish heritage service.");
    }

    const saved = await readState("progress");
    if (saved && saved.version === 1) {
      cursor = saved.cursor || 0;
      done = saved.done || 0;
      found = saved.found || 0;
      results = saved.results || [];
    } else {
      cursor = 0;
      done = 0;
      found = 0;
      results = [];
      await saveProgress();
    }
    updateInterface();
  }

  async function scanOne() {
    if (!running) return;
    const record = records[cursor];
    if (!record) {
      running = false;
      await saveProgress();
      updateInterface();
      setStatus("Discovery run complete for the loaded Dublin NIAH inventory. Review candidates before publication.", "good");
      log("COMPLETE — " + done + " records searched; " + found + " image candidates collected.");
      return;
    }

    setStatus("Searching " + record.name + " (" + (cursor + 1) + " of " + records.length + "). Waiting for image-source response…");
    updateInterface();

    try {
      const images = await commonsSearch(record);
      const ranked = images.map((image) => ({ ...image, matchScore: scoreMatch(record, image) }))
        .sort((a, b) => b.matchScore - a.matchScore).slice(0, 3);
      if (ranked.length) {
        results.push({ archive: record, candidates: ranked, status: "UNVERIFIED_MATCH" });
        found += ranked.length;
        log(record.id + " · " + record.name + " → " + ranked.length + " possible image(s)");
      }
      cursor += 1;
      done += 1;
      await saveProgress();
      updateInterface();
    } catch (error) {
      running = false;
      await saveProgress();
      updateInterface();
      setStatus("Search paused after a source error. Progress is saved. Press RESUME to continue: " + error.message, "warn");
      log("PAUSED at " + record.id + ": " + error.message);
      return;
    }

    if (cursor >= records.length) {
      running = false;
      await saveProgress();
      updateInterface();
      setStatus("Finished searching all loaded Dublin NIAH records. Candidates need exact-object and licence review.", "good");
      return;
    }

    setStatus("Searched " + done + " of " + records.length + ": " + record.name + ". " +
      (results.length ? "Candidate images are being collected." : "No match for this building yet."));
    await sleep(1400);
    if (running) timer = setTimeout(() => { scanOne(); }, 20);
  }

  function exportResults() {
    if (!results.length) {
      setStatus("No candidate images have been found yet.", "warn");
      return;
    }
    const exportData = {
      schema_version: 1,
      project: "CICAN DUBLIN",
      source: "Official NIAH Feature Service and Wikimedia Commons",
      exported_at: new Date().toISOString(),
      searched: done,
      total: records.length,
      candidates: results
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" });
    const objectUrl = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = objectUrl;
    anchor.download = "cican-automatic-visual-discovery.json";
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1200);
    setStatus("Exported " + results.length + " location groups. Candidates are not automatically approved or published.", "good");
  }

  $("start").addEventListener("click", async () => {
    try {
      $("start").disabled = true;
      setStatus("START BUTTON RECEIVED · Initialising local progress storage…", "good");
      if (!db) db = await openDatabase();
      await preflight();
      if (!records.length) await loadInventory();
      running = true;
      updateInterface();
      setStatus("Automatic discovery is running. Progress updates after every building.", "good");
      scanOne();
    } catch (error) {
      running = false;
      updateInterface();
      setStatus("Automatic discovery could not start: " + error.message, "warn");
      log("START ERROR: " + error.message);
    }
  });

  $("pause").addEventListener("click", async () => {
    running = false;
    clearTimeout(timer);
    await saveProgress();
    updateInterface();
    setStatus("Paused. Progress is saved on this device. Press RESUME when ready.");
  });

  $("resume").addEventListener("click", () => {
    if (!records.length) return;
    running = true;
    updateInterface();
    setStatus("Resuming automatically from building " + (cursor + 1) + " of " + records.length + ".", "good");
    scanOne();
  });

  $("export").addEventListener("click", exportResults);

  (async () => {
    try {
      db = await openDatabase();
      const saved = await readState("progress");
      const inventory = await readState("inventory");
      if (Array.isArray(inventory)) {
        records = inventory;
        $("total").textContent = records.length;
      }
      if (saved) {
        cursor = saved.cursor || 0;
        done = saved.done || 0;
        found = saved.found || 0;
        results = saved.results || [];
      }
      updateInterface();
      if (saved && saved.running && cursor < records.length) {
        running = true;
        updateInterface();
        setStatus("Automatically resuming your previous discovery run…", "good");
        scanOne();
      } else if (records.length) {
        setStatus("Restored saved progress. Press RESUME to continue from building " + (cursor + 1) + ".", "good");
      }
    } catch (error) {
      setStatus("Local discovery storage is unavailable in this browser: " + error.message, "warn");
    }
  })();
})();
