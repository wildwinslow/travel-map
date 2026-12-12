/* Pure core for the travel map — mirrors the block inside index.html. */
const PRESETS = [
  ['Charlotte, NC', 35.2271, -80.8431], ['Raleigh-Durham, NC', 35.8800, -78.7880],
  ['San Francisco, CA', 37.7749, -122.4194], ['Manila, PH', 14.5995, 120.9842],
  ['Makati, PH', 14.5547, 121.0244], ['El Nido, PH', 11.1956, 119.4180],
  ['New York, NY', 40.7128, -74.0060], ['London, UK', 51.5074, -0.1278],
  ['Paris, FR', 48.8566, 2.3522], ['Tokyo, JP', 35.6762, 139.6503],
  ['Seoul, KR', 37.5665, 126.9780], ['Sydney, AU', -33.8688, 151.2093],
  ['Auckland, NZ', -36.8485, 174.7633], ['Mexico City, MX', 19.4326, -99.1332],
];

function round6(n) { return Math.round(n * 1e6) / 1e6; }

function normalizePlace(raw = {}) {
  const now = Date.now();
  // Number('') is 0 — a valid coordinate — so blank fields must be rejected
  // explicitly, otherwise an empty form silently drops a place at 0,0.
  const blank = v => v === '' || v === null || v === undefined;
  const lat = blank(raw.lat) ? NaN : Number(raw.lat);
  const lng = blank(raw.lng) ? NaN : Number(raw.lng);
  const valid = Number.isFinite(lat) && Number.isFinite(lng) &&
                lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
  return {
    id: String(raw.id || 'p_' + now + '_' + Math.random().toString(36).slice(2, 7)),
    name: String(raw.name || '').trim().slice(0, 80) || 'Unnamed place',
    lat: valid ? round6(lat) : null,
    lng: valid ? round6(lng) : null,
    when: typeof raw.when === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.when) ? raw.when : '',
    note: String(raw.note || '').slice(0, 200),
    created: Number(raw.created) || now,
    updated: Number(raw.updated) || now,
  };
}

function addPlace(state, place) {
  const p = normalizePlace(place);
  if (p.lat === null || p.lng === null) throw new Error('valid latitude and longitude required');
  return { ...state, places: [...state.places, p] };
}

function removePlace(state, id) {
  return { ...state, places: state.places.filter(p => p.id !== id) };
}

/* Edit in place: keeps the original id and created stamp, bumps updated.
   Throws on invalid coordinates so a bad edit can't silently blank a pin. */
function updatePlace(state, id, changes) {
  const existing = state.places.find(p => p.id === id);
  if (!existing) throw new Error('no such place: ' + id);
  const merged = normalizePlace({ ...existing, ...changes, id: existing.id, created: existing.created });
  if (merged.lat === null || merged.lng === null) throw new Error('valid latitude and longitude required');
  merged.updated = Date.now();
  return { ...state, places: state.places.map(p => (p.id === id ? merged : p)) };
}

function stats(state) {
  const ps = state.places;
  const countries = new Set(ps.map(p => {
    const m = /,\s*([A-Z]{2})$/.exec(p.name);
    return m ? m[1] : null;
  }).filter(Boolean));
  const years = new Set(ps.map(p => p.when.slice(0, 4)).filter(Boolean));
  return { places: ps.length, countries: countries.size, years: years.size };
}

function exportJSON(state) { return JSON.stringify({ v: 1, places: state.places }, null, 2); }

function importJSON(text) {
  const raw = JSON.parse(text);
  if (!raw || typeof raw !== 'object') throw new Error('not an object');
  return { places: (Array.isArray(raw.places) ? raw.places : []).map(normalizePlace)
                    .filter(p => p.lat !== null && p.lng !== null) };
}

module.exports = { PRESETS, round6, normalizePlace, addPlace, removePlace, updatePlace, stats, exportJSON, importJSON };
