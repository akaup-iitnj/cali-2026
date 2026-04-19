// ============ Boot ============
document.getElementById('subtitle').textContent = TRIP.subtitle;

const travelersEl = document.getElementById('travelers');
TRIP.travelers.forEach(name => {
  const el = document.createElement('span');
  el.className = 'chip';
  el.textContent = name;
  travelersEl.appendChild(el);
});

// ============ Map ============
const map = L.map('map', { zoomControl: true, scrollWheelZoom: true })
  .setView([36.5, -121.5], 6);

// Subtle Carto Voyager tiles — clean, modern, labeled
L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
  attribution: '&copy; OpenStreetMap &copy; CARTO',
  subdomains: 'abcd', maxZoom: 19
}).addTo(map);

// Flatten all stops
const allStops = [];
TRIP.days.forEach((d, di) => {
  d.blocks.forEach((b, bi) => {
    allStops.push({ ...b, day: d, dayIndex: di, blockIndex: bi });
  });
});

// Build markers per day
const dayLayers = TRIP.days.map((d, di) => {
  const color = PHASE_COLORS[d.phase] || '#1f6b6b';
  const group = L.layerGroup();

  // Numbered pins for each block
  d.blocks.forEach((b, bi) => {
    const stopNum = di + 1; // day number
    const letter = ['M','A','N'][bi] || '•'; // morning/afternoon/night
    const icon = L.divIcon({
      className: '',
      html: `<div class="trek-pin" style="background:${color}"><span>${stopNum}<small>${letter}</small></span></div>`,
      iconSize: [30, 30],
      iconAnchor: [15, 30]
    });
    const m = L.marker(b.coords, { icon });
    m.on('click', () => openStop(di, bi));
    m.bindTooltip(`<b>${b.time}</b> — ${b.title}`, { direction: 'top', offset: [0, -24] });
    m.addTo(group);
  });

  // Route polyline connecting the day's blocks
  if (d.blocks.length > 1) {
    L.polyline(d.blocks.map(b => b.coords), {
      color, weight: 3, opacity: 0.7, dashArray: '6 6'
    }).addTo(group);
  }
  return { layer: group, day: d, color };
});

// Main PCH route — connecting all days in sequence
const fullRoute = L.polyline(
  TRIP.days.flatMap(d => d.blocks.map(b => b.coords)),
  { color: '#1f6b6b', weight: 2.5, opacity: 0.35 }
);

// Phase-level routes for filtered views
function buildPhaseRoute(filterFn) {
  const coords = TRIP.days.filter(filterFn).flatMap(d => d.blocks.map(b => b.coords));
  return L.polyline(coords, { color: '#1f6b6b', weight: 2.5, opacity: 0.4 });
}

// ============ State & rendering ============
let activeDay = null;    // index of currently focused day, or null
let currentFilter = 'all';

function setFilter(f) {
  currentFilter = f;
  document.querySelectorAll('.pill').forEach(p => p.classList.toggle('active', p.dataset.filter === f));
  renderDays();
  redrawMap();
}

function visibleDayIndices() {
  if (currentFilter === 'all') return TRIP.days.map((_, i) => i);
  const phaseMap = {
    phase1: 'Phase 1 — SF & The Foggy Coast',
    phase2: 'Phase 2 — Carmel & Big Sur Magic',
    phase3: 'Phase 3 — Santa Barbara & LA Lights'
  };
  const phase = phaseMap[currentFilter];
  return TRIP.days.map((d, i) => d.phase === phase ? i : -1).filter(i => i >= 0);
}

function redrawMap() {
  // Clear everything we added
  dayLayers.forEach(dl => map.removeLayer(dl.layer));
  if (map.hasLayer(fullRoute)) map.removeLayer(fullRoute);

  const vis = visibleDayIndices();
  vis.forEach(i => dayLayers[i].layer.addTo(map));

  // Show an overall route for the visible scope
  if (vis.length > 1) {
    const coords = vis.flatMap(i => TRIP.days[i].blocks.map(b => b.coords));
    L.polyline(coords, { color: '#1f6b6b', weight: 2, opacity: 0.28 })
      .addTo(map);
  }

  // Fit bounds
  if (activeDay !== null && vis.includes(activeDay)) {
    const d = TRIP.days[activeDay];
    const bounds = L.latLngBounds(d.blocks.map(b => b.coords));
    map.flyToBounds(bounds.pad(0.35), { duration: 0.6, maxZoom: 12 });
  } else {
    const allCoords = vis.flatMap(i => TRIP.days[i].blocks.map(b => b.coords));
    if (allCoords.length) {
      map.flyToBounds(L.latLngBounds(allCoords).pad(0.12), { duration: 0.6 });
    }
  }
  updateBanner();
}

function updateBanner() {
  const banner = document.getElementById('day-banner');
  if (activeDay !== null) {
    const d = TRIP.days[activeDay];
    banner.hidden = false;
    banner.textContent = `Day ${activeDay + 1} · ${d.label} · ${d.hub}`;
  } else {
    banner.hidden = true;
  }
}

function renderDays() {
  const list = document.getElementById('days');
  list.innerHTML = '';
  const vis = visibleDayIndices();
  vis.forEach(i => {
    const d = TRIP.days[i];
    const color = PHASE_COLORS[d.phase] || '#1f6b6b';
    const li = document.createElement('li');
    li.className = 'day' + (activeDay === i ? ' active' : '');
    li.innerHTML = `
      <div class="day-head">
        <div class="day-head-l">
          <span class="day-num">Day ${i + 1}</span>
          <span class="day-date">${d.label}</span>
          <span class="day-hub">${d.hub}</span>
        </div>
        <span class="weather">${d.weather || ''}</span>
      </div>
      <span class="phase-tag" style="background:${color}">${d.phase}</span>
      <div class="blocks">
        ${d.blocks.map((b, bi) => `
          <div class="block" data-day="${i}" data-block="${bi}">
            <div class="block-time">${b.time}</div>
            <div>
              <div class="block-title">${b.title}</div>
              <div class="block-loc">${b.loc || ''}</div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
    li.querySelector('.day-head').addEventListener('click', () => focusDay(i));
    li.querySelectorAll('.block').forEach(el => {
      el.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const di = +el.dataset.day, bi = +el.dataset.block;
        focusDay(di);
        openStop(di, bi);
      });
    });
    list.appendChild(li);
  });
}

function focusDay(i) {
  activeDay = (activeDay === i) ? null : i;
  renderDays();
  redrawMap();

  // Scroll the active card into view
  if (activeDay !== null) {
    const card = document.querySelector(`.day.active`);
    if (card) card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

function openStop(di, bi) {
  const d = TRIP.days[di];
  const b = d.blocks[bi];
  document.getElementById('stop-time').textContent = b.time;
  document.getElementById('stop-day').textContent = `Day ${di + 1} · ${d.label}`;
  document.getElementById('stop-title').textContent = b.title;
  document.getElementById('stop-loc').textContent = b.loc || '';
  document.getElementById('stop-note').textContent = b.note || '';
  const q = encodeURIComponent(b.loc || (b.coords.join(',')));
  document.getElementById('stop-gmaps').href = `https://www.google.com/maps/search/?api=1&query=${q}`;
  document.getElementById('stop-sheet').hidden = false;
  map.flyTo(b.coords, 12, { duration: 0.7 });
}

document.getElementById('stop-close').addEventListener('click', () => {
  document.getElementById('stop-sheet').hidden = true;
});

// Legend
const legend = document.getElementById('legend');
legend.innerHTML = Object.entries(PHASE_COLORS).map(([label, color]) =>
  `<div class="legend-row"><span class="legend-dot" style="background:${color}"></span>${label}</div>`
).join('');

// Filter controls
document.querySelectorAll('.pill').forEach(p => {
  p.addEventListener('click', () => setFilter(p.dataset.filter));
});

// Initial render
renderDays();
redrawMap();
