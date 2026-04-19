// Trip data is fetched live from the Google Sheet.
// Edit the sheet → refresh the site → see updates.
const SHEET_ID = "1qJfyNY7G4cKjG5eGtxZ0JCjBxfwy01sOV72rV7Ibi_I";
const SHEET_NAME = "Sheet1";
const SHEET_CSV_URL =
  `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(SHEET_NAME)}`;

// Phase colors for map pins + legend
const PHASE_COLORS = {
  "Phase 1: San Francisco & The Foggy Coast": "#e86a4f",
  "Phase 2: Carmel & The Big Sur Magic":       "#d4a24c",
  "Phase 3: Santa Barbara & The Los Angeles Lights": "#7a9e7e",
  "Return Home":                                "#8892a6"
};

// Trimmed display labels for legend (map long phase names → short)
const PHASE_SHORT = {
  "Phase 1: San Francisco & The Foggy Coast":        "Phase 1 · SF & Foggy Coast",
  "Phase 2: Carmel & The Big Sur Magic":             "Phase 2 · Carmel & Big Sur",
  "Phase 3: Santa Barbara & The Los Angeles Lights": "Phase 3 · Santa Barbara & LA",
  "Return Home":                                      "Return Home"
};

// ---- Minimal CSV parser (handles quoted cells with commas / newlines) ----
function parseCSV(text) {
  const rows = [];
  let row = [], cell = "", inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i], n = text[i + 1];
    if (inQuotes) {
      if (c === '"' && n === '"') { cell += '"'; i++; }
      else if (c === '"') { inQuotes = false; }
      else { cell += c; }
    } else {
      if (c === '"') inQuotes = true;
      else if (c === ",") { row.push(cell); cell = ""; }
      else if (c === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
      else if (c === "\r") { /* skip */ }
      else cell += c;
    }
  }
  if (cell.length || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

// ---- Turn CSV rows into the structured trip format ----
function buildTripFromCSV(rows) {
  // Row 0 = headers. Normalize header names to find column indexes.
  const headers = rows[0].map(h => (h || "").trim().toLowerCase());
  const col = (name) => headers.findIndex(h => h === name.toLowerCase());

  const idx = {
    phase:    col("phases"),
    date:     col("date"),
    day:      col("day"),
    time:     col("time of day"),
    activity: col("activity"),
    location: col("location"),
    weather:  col("weather (°c)"),
    transport: col("transport"),
    notes:    col("notes"),
    lat:      col("lat"),
    lng:      col("lng"),
  };

  // Row 1 is often a sub-header row in this sheet (traveler names under leave tracker).
  // Skip any rows that lack both a date and an activity.
  const dataRows = rows.slice(1).filter(r =>
    (r[idx.date] || "").trim() || (r[idx.activity] || "").trim()
  );

  const days = [];
  let currentPhase = "Return Home";
  let currentDay = null;

  for (const r of dataRows) {
    const phase    = (r[idx.phase]    || "").trim();
    const date     = (r[idx.date]     || "").trim();
    const dayName  = (r[idx.day]      || "").trim();
    const time     = (r[idx.time]     || "").trim();
    const activity = (r[idx.activity] || "").trim();
    const location = (r[idx.location] || "").trim();
    const weather  = (r[idx.weather]  || "").trim();
    const notes    = (r[idx.notes]    || "").trim();
    const lat      = parseFloat(r[idx.lat]);
    const lng      = parseFloat(r[idx.lng]);

    if (phase) currentPhase = phase;

    // New day starts whenever a date appears
    if (date) {
      currentDay = {
        date, label: dayName ? `${dayName.slice(0,3)} · ${date}` : date,
        phase: currentPhase,
        hub: location || "",
        weather,
        blocks: []
      };
      days.push(currentDay);
    }
    if (!currentDay) continue;
    if (!activity) continue;

    // Fallback coords (center of CA) if missing so pin still renders
    const coords = (!isNaN(lat) && !isNaN(lng)) ? [lat, lng] : null;

    currentDay.blocks.push({
      time: time || "—",
      title: activity,
      loc: location,
      note: notes,
      coords
    });

    // Update hub if the day didn't have one yet
    if (!currentDay.hub && location) currentDay.hub = location;
    if (!currentDay.weather && weather) currentDay.weather = weather;
  }

  // Compute center/zoom per day from its blocks
  for (const d of days) {
    const pts = d.blocks.map(b => b.coords).filter(Boolean);
    if (pts.length) {
      const lats = pts.map(p => p[0]), lngs = pts.map(p => p[1]);
      d.center = [(Math.min(...lats) + Math.max(...lats)) / 2,
                  (Math.min(...lngs) + Math.max(...lngs)) / 2];
    } else {
      d.center = [36.5, -121.5];
    }
  }

  return {
    title: "California Coast Road Trip",
    subtitle: "Boston → SF → PCH → LA → Boston · June 24 – July 5",
    travelers: ["Ashray", "Himani", "Shubhangi"],
    days
  };
}

// Async loader — resolves to the TRIP object
async function loadTrip() {
  const resp = await fetch(SHEET_CSV_URL, { cache: "no-store" });
  if (!resp.ok) throw new Error("Failed to fetch sheet: " + resp.status);
  const text = await resp.text();
  const rows = parseCSV(text);
  return buildTripFromCSV(rows);
}
