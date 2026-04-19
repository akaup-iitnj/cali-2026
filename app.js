// ============ Leaflet map init ============
const map = L.map('map', { zoomControl: true, scrollWheelZoom: true })
  .setView([36.5, -121.5], 6);

L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
  attribution: '&copy; OpenStreetMap &copy; CARTO',
  subdomains: 'abcd', maxZoom: 19
}).addTo(map);

// State that depends on TRIP being loaded
let TRIP = null;
let dayLayers = [];
let activeDay = null;
let currentFilter = 'all';
let overlayRoute = null;

// ============ Boot ============
(async function boot() {
  showLoading(true);
  try {
    TRIP = await loadTrip();
  } catch (err) {
    console.error(err);
    showError("Couldn't load the trip sheet. Check that the sheet is shared as 'Anyone with the link can view.'");
    return;
  }
  document.getElementById('subtitle').textContent = TRIP.subtitle;

  const travelersEl = document.getElementById('travelers');
  TRIP.travelers.forEach(name => {
    const el = document.createElement('span');
    el.className = 'chip';
    el.textContent = name;
    travelersEl.appendChild(el);
  });

  buildDayLayers();
  buildLegend();
  bindFilters();
  renderDays();
  redrawMap();
  showLoading(false);
})();

function showLoading(on) {
  let el = document.getElementById('loader');
  if (!el) {
    el = document.createElement('div');
    el.id = 'loader';
    el.className = 'loader';
    el.textContent = 'Loading latest plan from Google Sheets…';
    document.body.appendChild(el);
  }
  el.style.display = on ? 'block' : 'none';
}
function showError(msg) {
  showLoading(false);
  const el = document.createElement('div');
  el.className = 'loader loader-err';
  el.textContent = msg;
  document.body.appendChild(el);
}

// ============ Map layers per day ============
function buildDayLayers() {
  dayLayers = TRIP.days.map((d) => {
    const color = PHASE_COLORS[d.phase] || '#1f6b6b';
    const group = L.layerGroup();

    d.blocks.forEach((b, bi) => {
      if (!b.coords) return;
      const stopNum = TRIP.days.indexOf(d) + 1;
      const letter = ['M','A','N'][bi] || '•';
      const icon = L.divIcon({
        className: '',
        html: `<div class="trek-pin" style="background:${color}"><span>${stopNum}<small>${letter}</small></span></div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 30]
      });
      const m = L.marker(b.coords, { icon });
      m.on('click', () => openStop(TRIP.days.indexOf(d), bi));
      m.bindTooltip(`<b>${b.time}</b> — ${b.title}`, { direction: 'top', offset: [0, -24] });
      m.addTo(group);
    });

    const pts = d.blocks.map(b => b.coords).filter(Boolean);
    if (pts.length > 1) {
      L.polyline(pts, { color, weight: 3, opacity: 0.7, dashArray: '6 6' }).addTo(group);
    }
    return { layer: group, day: d, color };
  });
}

function buildLegend() {
  const legend = document.getElementById('legend');
  const usedPhases = [...new Set(TRIP.days.map(d => d.phase))];
  legend.innerHTML = usedPhases.map(p => {
    const color = PHASE_COLORS[p] || '#8892a6';
    const short = PHASE_SHORT[p] || p;
    return `<div class="legend-row"><span class="legend-dot" style="background:${color}"></span>${short}</div>`;
  }).join('');
}

function bindFilters() {
  document.querySelectorAll('.pill').forEach(p => {
    p.addEventListener('click', () => setFilter(p.dataset.filter));
  });
}

function setFilter(f) {
  currentFilter = f;
  document.querySelectorAll('.pill').forEach(p => p.classList.toggle('active', p.dataset.filter === f));
  activeDay = null;
  renderDays();
  redrawMap();
}

function visibleDayIndices() {
  if (currentFilter === 'all') return TRIP.days.map((_, i) => i);
  const match = {
    phase1: "Phase 1: San Francisco & The Foggy Coast",
    phase2: "Phase 2: Carmel & The Big Sur Magic",
    phase3: "Phase 3: Santa Barbara & The Los Angeles Lights"
  }[currentFilter];
  return TRIP.days.map((d, i) => d.phase === match ? i : -1).filter(i => i >= 0);
}

function redrawMap() {
  dayLayers.forEach(dl => map.removeLayer(dl.layer));
  if (overlayRoute) { map.removeLayer(overlayRoute); overlayRoute = null; }

  const vis = visibleDayIndices();
  vis.forEach(i => dayLayers[i].layer.addTo(map));

  if (vis.length > 1) {
    const coords = vis.flatMap(i => TRIP.days[i].blocks.map(b => b.coords).filter(Boolean));
    if (coords.length > 1) {
      overlayRoute = L.polyline(coords, { color: '#1f6b6b', weight: 2, opacity: 0.28 }).addTo(map);
    }
  }

  if (activeDay !== null && vis.includes(activeDay)) {
    const d = TRIP.days[activeDay];
    const pts = d.blocks.map(b => b.coords).filter(Boolean);
    if (pts.length) {
      const bounds = L.latLngBounds(pts);
      map.flyToBounds(bounds.pad(0.35), { duration: 0.6, maxZoom: 12 });
    }
  } else {
    const allCoords = vis.flatMap(i => TRIP.days[i].blocks.map(b => b.coords).filter(Boolean));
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
    banner.textContent = `Day ${activeDay + 1} · ${d.label} · ${d.hub || ''}`;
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
    const short = PHASE_SHORT[d.phase] || d.phase;
    const li = document.createElement('li');
    li.className = 'day' + (activeDay === i ? ' active' : '');
    li.innerHTML = `
      <div class="day-head">
        <div class="day-head-l">
          <span class="day-num">Day ${i + 1}</span>
          <span class="day-date">${escapeHtml(d.label)}</span>
          <span class="day-hub">${escapeHtml(d.hub || '')}</span>
        </div>
        <span class="weather">${escapeHtml(d.weather || '')}</span>
      </div>
      <span class="phase-tag" style="background:${color}">${escapeHtml(short)}</span>
      <div class="blocks">
        ${d.blocks.map((b, bi) => `
          <div class="block" data-day="${i}" data-block="${bi}">
            <div class="block-time">${escapeHtml(b.time)}</div>
            <div>
              <div class="block-title">${escapeHtml(b.title)}</div>
              <div class="block-loc">${escapeHtml(b.loc || '')}</div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
    li.querySelector('.day-head').addEventListener('click', () => focusDay(i));
    li.querySelectorAll('.block').forEach(el => {
      el.addEventListener('click', (ev) => {
        ev.stopPropagation();
        focusDay(+el.dataset.day);
        openStop(+el.dataset.day, +el.dataset.block);
      });
    });
    list.appendChild(li);
  });
}

function focusDay(i) {
  activeDay = (activeDay === i) ? null : i;
  renderDays();
  redrawMap();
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
  const q = encodeURIComponent(b.loc || (b.coords ? b.coords.join(',') : b.title));
  document.getElementById('stop-gmaps').href = `https://www.google.com/maps/search/?api=1&query=${q}`;
  document.getElementById('stop-sheet').hidden = false;
  if (b.coords) map.flyTo(b.coords, 12, { duration: 0.7 });
}

document.getElementById('stop-close').addEventListener('click', () => {
  document.getElementById('stop-sheet').hidden = true;
});

// ---- utils ----
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, ch => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[ch]));
}
