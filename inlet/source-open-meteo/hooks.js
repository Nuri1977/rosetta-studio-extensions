'use strict';
// Code the Open-Meteo config cannot say on its own.
//
// Open-Meteo answers one place as one object and several places as a list of
// them, and gives each hourly or daily block as columns: { time: [...],
// temperature_2m: [...] }. omRows turns the block named by the stream
// (hourly or daily) into one row per place and time, with the place as it was
// written in the settings (Open-Meteo moves the coordinates to its grid).
// omLats and omLons give the comma-separated latitudes and longitudes for
// the query, omOk says whether the places are written right.

const places = (text) => String(text ?? '').split(/[;\n]/).map((p) => p.trim()).filter(Boolean);
const coords = (text) => places(text).map((p) => p.split(',').map((x) => x.trim()));
const omOk = (text) => {
  const list = coords(text);
  return list.length > 0 && list.every((p) => p.length === 2 && p.every((x) => x !== '' && Number.isFinite(Number(x))) && Math.abs(Number(p[0])) <= 90 && Math.abs(Number(p[1])) <= 180);
};
const omLats = (text) => coords(text).map((p) => p[0]).join(',');
const omLons = (text) => coords(text).map((p) => p[1]).join(',');
const iso = (t) => new Date(Number(t) * 1000).toISOString();

const omRows = (body, scope) => {
  const list = Array.isArray(body) ? body : body && typeof body === 'object' ? [body] : [];
  const name = (scope && scope.stream && scope.stream.name) || '';
  const block = name.endsWith('hourly') ? 'hourly' : 'daily';
  const asked = coords(scope && scope.config && scope.config.locations).map((p) => p.join(','));
  const out = [];
  list.forEach((place, i) => {
    const b = place && place[block];
    if (!b || !Array.isArray(b.time)) return;
    b.time.forEach((t, k) => {
      const row = { location: asked[i] ?? `${place.latitude},${place.longitude}`, latitude: place.latitude, longitude: place.longitude, elevation: place.elevation };
      for (const [key, values] of Object.entries(b)) if (key !== 'time') row[key] = Array.isArray(values) ? values[k] ?? null : null;
      if (block === 'hourly') row.time = iso(t); else row.date = iso(t).slice(0, 10);
      out.push(row);
    });
  });
  return out;
};

module.exports = { omRows, omLats, omLons, omOk };
