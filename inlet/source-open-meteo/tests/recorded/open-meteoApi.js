'use strict';
// Recorded Open-Meteo answers for the tests, written by hand in the shape of
// the Open-Meteo forecast, historical weather and air quality API
// documentation (open-meteo.com/en/docs); NOT captured from the real service.
// Every number in it is made up.
//
// One place is one object, several places a list of them, each with
// { latitude, longitude, elevation, hourly|daily: { time: [...], var: [...] } }
// and times as unix seconds (timeformat=unixtime). A bad parameter is a 400
// with { error: true, reason }. One 429 on the way.

const FORECAST = 'https://api.open-meteo.com';
const ARCHIVE = 'https://archive-api.open-meteo.com';
const AIR = 'https://air-quality-api.open-meteo.com';
const DAY = 86400;

const createOpenMeteoApi = (todayMs) => {
  const today = todayMs / 1000;
  let calls = 0;
  let bump = 0;
  const answer = (req, block, times) => {
    if (req.query.get('timeformat') !== 'unixtime' || req.query.get('timezone') !== 'GMT') return { status: 400, json: { error: true, reason: 'timeformat and timezone' } };
    const lats = (req.query.get('latitude') || '').split(',');
    const lons = (req.query.get('longitude') || '').split(',');
    if (!lats[0] || lats.length !== lons.length) return { status: 400, json: { error: true, reason: 'Latitude and longitude must have the same number of elements' } };
    const vars = (req.query.get(block) || '').split(',').filter(Boolean);
    const places = lats.map((lat, i) => {
      const b = { time: times };
      for (const v of vars) b[v] = times.map((t, k) => (v === 'weather_code' ? (k % 4) * 2 : v === 'sunrise' ? t + 6 * 3600 : v === 'sunset' ? t + 16 * 3600 : Math.round((i * 3 + (k % 10) + bump) * 10) / 10));
      return { latitude: Math.round(Number(lat) * 100 + 1) / 100, longitude: Number(lons[i]), elevation: 240 + i, generationtime_ms: 0.1, utc_offset_seconds: 0, timezone: 'GMT', [`${block}_units`]: { time: 'unixtime' }, [block]: b };
    });
    return { json: places.length === 1 ? places[0] : places };
  };
  const hours = (days) => Array.from({ length: days * 24 }, (_, k) => today + k * 3600);
  const handler = (req) => {
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: true, reason: 'Too many requests' } };
    if (req.path === '/v1/forecast') {
      const days = Number(req.query.get('forecast_days') || 7);
      if (req.query.get('hourly')) return answer(req, 'hourly', hours(days));
      return answer(req, 'daily', Array.from({ length: days }, (_, k) => today + k * DAY));
    }
    if (req.path === '/v1/archive') {
      const from = Date.parse(`${req.query.get('start_date')}T00:00:00Z`) / 1000;
      const to = Date.parse(`${req.query.get('end_date')}T00:00:00Z`) / 1000;
      if (!(to >= from)) return { status: 400, json: { error: true, reason: 'end_date before start_date' } };
      const times = [];
      for (let t = from; t <= to; t += DAY) times.push(t);
      return answer(req, 'daily', times);
    }
    if (req.path === '/v1/air-quality') return answer(req, 'hourly', hours(Number(req.query.get('forecast_days') || 5)));
    return { status: 404, json: { error: true, reason: 'Not Found' } };
  };
  return { handler, advance: () => { bump = 1; } };
};

module.exports = { createOpenMeteoApi, FORECAST, ARCHIVE, AIR };
