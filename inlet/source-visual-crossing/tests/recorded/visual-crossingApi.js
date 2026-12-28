'use strict';
// Recorded Visual Crossing answers for the tests, written by hand in the
// shape of the Timeline Weather API documentation
// (www.visualcrossing.com/resources/documentation/weather-api/timeline-weather-api);
// NOT captured from the real service. Every reading in it is made up.
//
// /VisualCrossingWebServices/rest/services/timeline/{place}/{from}/{to} with
// key, unitGroup, include (days, hours or current) and contentType=json
// gives { resolvedAddress, latitude, longitude, timezone, days: [{ datetime,
// hours: [...] }], currentConditions }. A wrong key is a 401 and an unknown
// place a 400, both as plain text.

const ORIGIN = 'https://weather.visualcrossing.com';
const D = 86400000;
const KEY = 'vc-test-key';

const createVisualCrossingApi = (todayMs) => {
  const PLACES = { 'Skopje,MK': { lat: 41.9961, lon: 21.4317, tz: 'Europe/Skopje', base: 3 }, 'London,UK': { lat: 51.5064, lon: -0.1272, tz: 'Europe/London', base: 7 } };
  let today = todayMs;
  const day = (t) => new Date(t).toISOString().slice(0, 10);
  const reading = (base, t) => ({ temp: base + ((t / 3600000) % 24) / 4, feelslike: base - 1, dew: -1, humidity: 80, precip: 0.2, precipprob: 30, preciptype: ['rain'], snow: 0, snowdepth: 0, windgust: 20, windspeed: 10, winddir: 220, pressure: 1015, cloudcover: 70, visibility: 10, solarradiation: 50, uvindex: 1, conditions: 'Partially cloudy', icon: 'partly-cloudy-day' });
  const handler = (req) => {
    if (req.query.get('key') !== KEY) return { status: 401, text: `No account found with API key '${req.query.get('key')}'` };
    const m = req.path.match(/^\/VisualCrossingWebServices\/rest\/services\/timeline\/([^/]+)(?:\/(\d{4}-\d\d-\d\d)\/(\d{4}-\d\d-\d\d))?$/);
    if (!m) return { status: 404, text: 'Not found' };
    const name = decodeURIComponent(m[1]);
    const p = PLACES[name];
    if (!p) return { status: 400, text: 'Bad API Request:Invalid location parameter value.' };
    const include = req.query.get('include');
    const out = { queryCost: 1, latitude: p.lat, longitude: p.lon, resolvedAddress: `${name.split(',')[0]}, resolved`, address: name, timezone: p.tz, tzoffset: 1 };
    if (include === 'current') return { json: { ...out, currentConditions: { datetime: '10:00:00', datetimeEpoch: Math.floor(today / 1000) + 36000, ...reading(p.base, today + 36000000), sunrise: '07:05:00', sunset: '16:10:00' } } };
    const days = [];
    for (let t = Date.parse(m[2]); t <= Math.min(Date.parse(m[3]), today + 15 * D); t += D) {
      const d = { datetime: day(t), datetimeEpoch: t / 1000, tempmax: p.base + 5, tempmin: p.base - 3, feelslikemax: p.base + 4, feelslikemin: p.base - 5, ...reading(p.base, t), precipcover: 4.2, solarenergy: 1.1, severerisk: 10, sunrise: '07:05:00', sunset: '16:10:00', moonphase: 0.5, description: 'Cloudy skies throughout the day.', source: t <= today ? 'obs' : 'fcst' };
      if (include === 'hours') d.hours = Array.from({ length: 24 }, (_, h) => ({ datetime: `${String(h).padStart(2, '0')}:00:00`, datetimeEpoch: (t + h * 3600000) / 1000, ...reading(p.base, t + h * 3600000), source: t <= today ? 'obs' : 'fcst' }));
      days.push(d);
    }
    return { json: { ...out, days } };
  };
  const advance = () => { today += 3 * D; };
  return { handler, advance, KEY };
};

module.exports = { createVisualCrossingApi, ORIGIN };
