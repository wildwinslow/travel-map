const c = require('./core.js');
let pass = 0, fail = 0;
const ok = (cond, n) => { if (cond) { pass++; console.log('  ok  ' + n); } else { fail++; console.log('  FAIL ' + n); } };
const section = s => console.log('== ' + s + ' ==');

section('normalizePlace');
{
  const p = c.normalizePlace({ name: '  Manila, PH  ', lat: 14.599512345, lng: 120.984212345, when: '2026-12-13', note: 'x'.repeat(400) });
  ok(p.name === 'Manila, PH', 'name trimmed');
  ok(p.lat === 14.599512 && p.lng === 120.984212, 'coords rounded to 6dp');
  ok(p.when === '2026-12-13', 'valid date kept');
  ok(p.note.length === 200, 'note clamped to 200');
  ok(c.normalizePlace({}).name === 'Unnamed place', 'blank name gets default');
  ok(c.normalizePlace({ name: 'z'.repeat(200) }).name.length === 80, 'name clamped to 80');
  ok(c.normalizePlace({ lat: 91, lng: 0 }).lat === null, 'lat out of range rejected');
  ok(c.normalizePlace({ lat: 0, lng: 181 }).lng === null, 'lng out of range rejected');
  ok(c.normalizePlace({ lat: 'abc', lng: 'def' }).lat === null, 'non-numeric rejected');
  ok(c.normalizePlace({ when: 'not-a-date' }).when === '', 'bad date blanked');
  ok(c.normalizePlace({ lat: -90, lng: -180 }).lat === -90, 'extreme values allowed');
  ok(c.normalizePlace({}).id.startsWith('p_'), 'id generated');
}

section('addPlace / removePlace are pure');
{
  const s0 = { places: [] };
  const s1 = c.addPlace(s0, { name: 'A', lat: 1, lng: 2 });
  ok(s0.places.length === 0, 'original untouched');
  ok(s1.places.length === 1, 'place appended');
  let threw = false; try { c.addPlace(s0, { name: 'B', lat: 'x', lng: 2 }); } catch (e) { threw = true; }
  ok(threw, 'invalid coords throw');
  const s2 = c.removePlace(s1, s1.places[0].id);
  ok(s2.places.length === 0 && s1.places.length === 1, 'remove is pure and works');
}

section('updatePlace');
{
  let s = { places: [] };
  s = c.addPlace(s, { id: 'a', name: 'Manila, PH', lat: 14.6, lng: 121, when: '2026-12-13', note: 'first' });
  s = c.addPlace(s, { id: 'b', name: 'El Nido, PH', lat: 11.2, lng: 119.4 });
  const before = s.places[0];

  const s2 = c.updatePlace(s, 'a', { name: 'Makati, PH', note: 'hotel' });
  const a = s2.places.find(p => p.id === 'a');
  ok(a.name === 'Makati, PH', 'name updated');
  ok(a.note === 'hotel', 'note updated');
  ok(a.lat === 14.6 && a.lng === 121, 'untouched coords preserved');
  ok(a.when === '2026-12-13', 'untouched date preserved');
  ok(a.id === 'a', 'id preserved');
  ok(a.created === before.created, 'created stamp preserved');
  ok(a.updated >= before.updated, 'updated stamp bumped');
  ok(s.places[0].name === 'Manila, PH', 'original state untouched (pure)');
  ok(s2.places.length === 2, 'no place added or lost');
  ok(s2.places.find(p => p.id === 'b').name === 'El Nido, PH', 'other place untouched');

  const s3 = c.updatePlace(s2, 'a', { lat: 1.234, lng: 5.678 });
  ok(s3.places.find(p => p.id === 'a').lat === 1.234, 'coords can be changed');

  let threw = false; try { c.updatePlace(s2, 'a', { lat: 'nope' }); } catch (e) { threw = true; }
  ok(threw, 'invalid coords rejected');
  let threw2 = false; try { c.updatePlace(s2, 'ghost', { name: 'x' }); } catch (e) { threw2 = true; }
  ok(threw2, 'unknown id rejected');
}

section('stats');
{
  let s = { places: [] };
  s = c.addPlace(s, { name: 'Manila, PH', lat: 14.6, lng: 121, when: '2026-12-13' });
  s = c.addPlace(s, { name: 'El Nido, PH', lat: 11.2, lng: 119.4, when: '2026-12-17' });
  s = c.addPlace(s, { name: 'San Francisco, CA', lat: 37.8, lng: -122.4, when: '2025-06-01' });
  s = c.addPlace(s, { name: 'Somewhere', lat: 0, lng: 0 });
  const st = c.stats(s);
  ok(st.places === 4, 'counts all places');
  ok(st.countries === 2, 'PH + CA = 2 countries (unlabelled ignored)');
  ok(st.years === 2, '2026 + 2025 = 2 years');
  const empty = c.stats({ places: [] });
  ok(empty.places === 0 && empty.countries === 0 && empty.years === 0, 'empty is safe');
}

section('export / import');
{
  let s = { places: [] };
  s = c.addPlace(s, { id: 'keep', name: 'Manila, PH', lat: 14.6, lng: 121, when: '2026-12-13', note: 'hi' });
  const text = c.exportJSON(s);
  ok(JSON.parse(text).v === 1, 'versioned');
  const back = c.importJSON(text);
  ok(back.places.length === 1, 'round-trip count');
  ok(back.places[0].name === 'Manila, PH' && back.places[0].note === 'hi', 'fields survive');
  ok(c.importJSON('{"places":"nope"}').places.length === 0, 'bad shape -> empty');
  ok(c.importJSON('{"places":[{"name":"bad","lat":999,"lng":0}]}').places.length === 0, 'invalid coords dropped');
  let threw = false; try { c.importJSON('nope'); } catch (e) { threw = true; }
  ok(threw, 'invalid JSON throws');
}

section('presets');
{
  ok(c.PRESETS.length >= 10, 'enough presets to be useful');
  ok(c.PRESETS.every(p => p.length === 3 && Number.isFinite(p[1]) && Number.isFinite(p[2])), 'all presets well-formed');
  ok(c.PRESETS.some(p => p[0].startsWith('Manila')), 'includes Manila');
  ok(c.PRESETS.every(p => Math.abs(p[1]) <= 90 && Math.abs(p[2]) <= 180), 'preset coords in range');
}

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
