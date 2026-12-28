'use strict';
// Code the World Air Quality Index config cannot say on its own.
//
// - feed, forecast: the API answers HTTP 200 also when it refuses a request
//   ({ status: "error", data: "Invalid key" }); these stop the sync with that
//   reason. feed gives the station's current values as one flat record (the
//   API sends "-" when it has no AQI); forecast gives one record per pollutant
//   and day.

const ok = (body) => {
  if (!body || body.status !== 'ok') throw new Error(`The World Air Quality Index refused the request: ${(body && (body.data || body.message)) || 'no reason given'}`);
  return body.data || {};
};
const num = (v) => (v === '-' || v === '' || v === undefined || v === null ? null : Number(v));

const feed = (body) => {
  const d = ok(body);
  const r = { idx: d.idx, aqi: num(d.aqi), dominentpol: d.dominentpol || null, city_name: d.city && d.city.name, city_url: d.city && d.city.url, latitude: d.city && d.city.geo ? num(d.city.geo[0]) : null, longitude: d.city && d.city.geo ? num(d.city.geo[1]) : null, measured_at: d.time && d.time.iso, time_zone: d.time && d.time.tz, attributions: d.attributions || [] };
  for (const [k, v] of Object.entries(d.iaqi || {})) r[k] = num(v && v.v);
  return [r];
};

const forecast = (body) => {
  const d = ok(body);
  const daily = (d.forecast && d.forecast.daily) || {};
  return Object.entries(daily).flatMap(([pollutant, days]) => (days || []).map((x) => ({ idx: d.idx, pollutant, day: x.day, avg: num(x.avg), min: num(x.min), max: num(x.max) })));
};

module.exports = { feed, forecast };
