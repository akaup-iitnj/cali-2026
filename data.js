// California Road Trip — June 24 – July 5, 2026
// Group: Ashray, Himani, Shubhangi (+ friends)

const TRIP = {
  title: "California Coast Road Trip",
  subtitle: "Boston → SF → PCH → LA → Boston · June 24 – July 5",
  travelers: ["Ashray", "Himani", "Shubhangi"],
  days: [
    {
      date: "2026-06-24",
      label: "Wed · Jun 24",
      phase: "Phase 1 — SF & The Foggy Coast",
      hub: "ACY → Boston → SFO",
      center: [41.7, -72.5],
      zoom: 5,
      blocks: [
        { time: "Morning",   title: "Drive from ACY to Boston",        loc: "Atlantic City → Boston", coords: [39.4582, -74.5773], note: "Leave early. ~5h drive." },
        { time: "Afternoon", title: "Park near Himani's place",        loc: "Boston, MA",             coords: [42.3601, -71.0589], note: "Regroup, pack light for SF." },
        { time: "Night",     title: "Fly BOS → SFO (8pm, land 1am)",   loc: "Logan → SFO",            coords: [42.3656, -71.0096], note: "Waymo from SFO to hotel." }
      ],
      weather: "☀️ 27° / 19° · Boston"
    },
    {
      date: "2026-06-25",
      label: "Thu · Jun 25",
      phase: "Phase 1 — SF & The Foggy Coast",
      hub: "San Francisco",
      center: [37.7749, -122.4194],
      zoom: 12,
      blocks: [
        { time: "Morning",   title: "Pick up the convertible · sleep in", loc: "SFO Rental",           coords: [37.6213, -122.3790], note: "Land 1am — recover." },
        { time: "Afternoon", title: "Walk the Embarcadero · lunch at Ferry Building", loc: "Ferry Building", coords: [37.7955, -122.3937] },
        { time: "Night",     title: "Sunset at Twin Peaks",              loc: "Twin Peaks",             coords: [37.7544, -122.4477], note: "360° city view at dusk." }
      ],
      weather: "🌫️ 18° / 11° · SF (foggy)"
    },
    {
      date: "2026-06-26",
      label: "Fri · Jun 26",
      phase: "Phase 1 — SF & The Foggy Coast",
      hub: "San Francisco",
      center: [37.8, -122.47],
      zoom: 12,
      blocks: [
        { time: "Morning",   title: "Drive across Golden Gate → Sausalito brunch", loc: "Golden Gate Bridge", coords: [37.8199, -122.4783] },
        { time: "Afternoon", title: "Land's End Lookout + Sutro Baths ruins",       loc: "Sutro Baths",        coords: [37.7804, -122.5137] },
        { time: "Night",     title: "Dinner in North Beach or walk Chinatown",     loc: "North Beach",        coords: [37.8060, -122.4103] }
      ],
      weather: "🌫️ 18° / 12° · SF (layers!)"
    },
    {
      date: "2026-06-27",
      label: "Sat · Jun 27",
      phase: "Phase 1 — SF & The Foggy Coast",
      hub: "SF → Half Moon Bay → Santa Cruz → Monterey",
      center: [36.95, -122.1],
      zoom: 9,
      blocks: [
        { time: "Morning",   title: "Leave SF · Gray Whale Cove stop",              loc: "Half Moon Bay",    coords: [37.4636, -122.4286] },
        { time: "Afternoon", title: "Santa Cruz Boardwalk / West Cliff Drive",      loc: "Santa Cruz",       coords: [36.9741, -122.0308] },
        { time: "Night",     title: "Seafood on Old Fisherman's Wharf · overnight", loc: "Monterey",         coords: [36.6002, -121.8947] }
      ],
      weather: "☀️ 26° / 12° · Santa Cruz"
    },
    {
      date: "2026-06-28",
      label: "Sun · Jun 28",
      phase: "Phase 2 — Carmel & Big Sur Magic",
      hub: "Monterey → Carmel",
      center: [36.5, -121.93],
      zoom: 11,
      blocks: [
        { time: "Morning",   title: "Monterey Bay Aquarium or whale watching",      loc: "Monterey Bay Aquarium", coords: [36.6181, -121.9018] },
        { time: "Afternoon", title: "Carmel-by-the-Sea · fairytale cottage streets", loc: "Carmel-by-the-Sea",    coords: [36.5552, -121.9233] },
        { time: "Night",     title: "Point Lobos sunset · Cypress Grove Trail",     loc: "Point Lobos",           coords: [36.5171, -121.9403] }
      ],
      weather: "🌊 16° / 11° · Monterey"
    },
    {
      date: "2026-06-29",
      label: "Mon · Jun 29",
      phase: "Phase 2 — Carmel & Big Sur Magic",
      hub: "Big Sur",
      center: [36.27, -121.8],
      zoom: 10,
      blocks: [
        { time: "Morning",   title: "Bixby Creek Bridge · the iconic shot",         loc: "Bixby Creek Bridge", coords: [36.3717, -121.9025] },
        { time: "Afternoon", title: "Pfeiffer Beach (purple sand) or McWay Falls",  loc: "McWay Falls",         coords: [36.1578, -121.6717] },
        { time: "Night",     title: "Lodge / redwood camp · stargazing",            loc: "Big Sur",             coords: [36.2704, -121.8081] }
      ],
      weather: "🌊 18° / 10° · Big Sur"
    },
    {
      date: "2026-06-30",
      label: "Tue · Jun 30",
      phase: "Phase 2 — Carmel & Big Sur Magic",
      hub: "San Simeon → SLO",
      center: [35.5, -120.9],
      zoom: 9,
      blocks: [
        { time: "Morning",   title: "Elephant Seal Rookery stop",                   loc: "San Simeon",          coords: [35.6619, -121.2522] },
        { time: "Afternoon", title: "Hearst Castle or Paso Robles wine country",    loc: "Hearst Castle",       coords: [35.6852, -121.1681] },
        { time: "Night",     title: "SLO overnight · visit the historic Mission",   loc: "San Luis Obispo",     coords: [35.2828, -120.6596] }
      ],
      weather: "☀️ 31° / 14° · SLO (hot!)"
    },
    {
      date: "2026-07-01",
      label: "Wed · Jul 1",
      phase: "Phase 3 — Santa Barbara & LA Lights",
      hub: "Solvang → Santa Barbara",
      center: [34.55, -120.0],
      zoom: 9,
      blocks: [
        { time: "Morning",   title: "Solvang (Danish village) pastries & windmills", loc: "Solvang",           coords: [34.5961, -120.1377] },
        { time: "Afternoon", title: "Santa Barbara · State Street & Stearns Wharf",  loc: "Stearns Wharf",      coords: [34.4099, -119.6855] },
        { time: "Night",     title: "Funk Zone tasting room at sunset",              loc: "Funk Zone",          coords: [34.4168, -119.6896] }
      ],
      weather: "☀️ 29° / 18° · Santa Barbara"
    },
    {
      date: "2026-07-02",
      label: "Thu · Jul 2",
      phase: "Phase 3 — Santa Barbara & LA Lights",
      hub: "Malibu → Santa Monica",
      center: [34.02, -118.6],
      zoom: 10,
      blocks: [
        { time: "Morning",   title: "Malibu · lunch at Malibu Seafood",              loc: "Malibu Seafood",    coords: [34.0391, -118.6769] },
        { time: "Afternoon", title: "Santa Monica Pier · Third Street Promenade",    loc: "Santa Monica Pier",  coords: [34.0083, -118.4988] },
        { time: "Night",     title: "LACMA Urban Light — best shots after dark",     loc: "LACMA",              coords: [34.0639, -118.3592] }
      ],
      weather: "☀️ 27° / 16° · Malibu"
    },
    {
      date: "2026-07-03",
      label: "Fri · Jul 3",
      phase: "Phase 3 — Santa Barbara & LA Lights",
      hub: "Los Angeles",
      center: [34.09, -118.35],
      zoom: 11,
      blocks: [
        { time: "Morning",   title: "Beverly Hills · window shop Rodeo Drive",       loc: "Rodeo Drive",        coords: [34.0700, -118.4000] },
        { time: "Afternoon", title: "Griffith Observatory · Hollywood Sign views",   loc: "Griffith Observatory", coords: [34.1184, -118.3004] },
        { time: "Night",     title: "Farewell dinner · WeHo or DTLA rooftop",        loc: "West Hollywood",     coords: [34.0900, -118.3617] }
      ],
      weather: "🔥 30° / 16° · LA (sunscreen!)"
    },
    {
      date: "2026-07-04",
      label: "Sat · Jul 4",
      phase: "Phase 3 — Santa Barbara & LA Lights",
      hub: "LA → LAX → Boston",
      center: [34.0, -118.4],
      zoom: 11,
      blocks: [
        { time: "Morning",   title: "Brunch · Venice Beach or Manhattan Beach",      loc: "Venice Beach",       coords: [33.9850, -118.4695] },
        { time: "Afternoon", title: "LAX for 2–3pm flight",                          loc: "LAX",                coords: [33.9416, -118.4085] },
        { time: "Night",     title: "Land in Boston ~1am Jul 5",                     loc: "Boston Logan",        coords: [42.3656, -71.0096] }
      ],
      weather: "🔥 29° / 16° · LA (July 4th!)"
    },
    {
      date: "2026-07-05",
      label: "Sun · Jul 5",
      phase: "Return Home",
      hub: "Boston → ACY",
      center: [40.8, -73.5],
      zoom: 6,
      blocks: [
        { time: "Morning",   title: "Wake up late in Boston",                        loc: "Boston, MA",          coords: [42.3601, -71.0589] },
        { time: "Afternoon", title: "Start the drive south",                         loc: "I-95 South",          coords: [41.3, -73.0] },
        { time: "Night",     title: "Reach ACY",                                     loc: "Atlantic City, NJ",   coords: [39.3643, -74.4229] }
      ],
      weather: "☀️ 30° / 21° · Boston"
    }
  ]
};

// Phase colors for map coloring
const PHASE_COLORS = {
  "Phase 1 — SF & The Foggy Coast":    "#e86a4f",
  "Phase 2 — Carmel & Big Sur Magic":  "#d4a24c",
  "Phase 3 — Santa Barbara & LA Lights": "#7a9e7e",
  "Return Home":                        "#8892a6"
};
