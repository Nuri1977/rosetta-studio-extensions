'use strict';
// Recorded WeatherAPI.com v1 for the tests, written by hand in the shape of
// its documentation (www.weatherapi.com/docs); NOT captured from the real
// API. Every value in it is made up.
//
// The key goes in the key query parameter; q is the place. /current.json
// answers { location, current }; /forecast.json (days) and /history.json (dt,
// end_dt within 30 days of it) answer { location, forecast: { forecastday:
// [{ date, day, astro, hour: [...] }] } }. A bad key answers 401 with
// { error: { code: 2006, message } }, an unknown place 400 with code 1006.

const ORIGIN = 'https://api.weatherapi.com';
const KEY = 'wa0123456789abcdef0123456789ab';
const PLACES = { london: ['London', 'City of London, Greater London', 'United Kingdom', 51.52, -0.11, 'Europe/London'], paris: ['Paris', 'Ile-de-France', 'France', 48.87, 2.33, 'Europe/Paris'] };

const createWeatherApi = () => {
  let days = 3;
  let calls = 0;
  const location = (p) => { const [name, region, country, lat, lon, tz] = PLACES[p]; return { name, region, country, lat, lon, tz_id: tz, localtime_epoch: 1766916000, localtime: '2026-12-28 10:00' }; };
  const hour = (t, c) => ({ time_epoch: t / 1000, time: new Date(t).toISOString().slice(0, 16).replace('T', ' '), temp_c: c, temp_f: c * 1.8 + 32, is_day: new Date(t).getUTCHours() === 12 ? 1 : 0, condition: { text: 'Partly cloudy', icon: '//cdn.weatherapi.com/x.png', code: 1003 }, wind_kph: 12.2, wind_degree: 250, wind_dir: 'WSW', pressure_mb: 1012, precip_mm: 0.1, snow_cm: 0, humidity: 82, cloud: 50, feelslike_c: c - 2, dewpoint_c: c - 3, vis_km: 10, gust_kph: 20.5, uv: 1, chance_of_rain: 30 });
  const day = (date, hours) => ({ date, date_epoch: Date.parse(date) / 1000, day: { maxtemp_c: 9.1, mintemp_c: 3.2, avgtemp_c: 6.4, maxwind_kph: 18.7, totalprecip_mm: 1.2, totalsnow_cm: 0, avgvis_km: 9.5, avghumidity: 84, daily_chance_of_rain: 70, daily_chance_of_snow: 0, condition: { text: 'Light rain', code: 1183 }, uv: 1 }, astro: { sunrise: '08:04 AM', sunset: '03:55 PM' }, hour: hours });
  const handler = (req) => {
    const q = req.query;
    if (q.get('key') !== KEY) return { status: 401, json: { error: { code: 2006, message: 'API key is invalid.' } } };
    calls += 1;
    if (calls === 3) return { status: 429, json: { error: { code: 2007, message: 'API key has exceeded calls per month quota.' } } };
    const p = (q.get('q') || '').trim().toLowerCase();
    if (!PLACES[p]) return { status: 400, json: { error: { code: 1006, message: 'No matching location found.' } } };
    if (req.path === '/v1/current.json') return { json: { location: location(p), current: { last_updated_epoch: 1766915100, last_updated: '2026-12-28 09:45', temp_c: p === 'london' ? 7.3 : 5.1, temp_f: 45.1, is_day: 1, condition: { text: 'Overcast', icon: '//cdn.weatherapi.com/y.png', code: 1009 }, wind_mph: 8.1, wind_kph: 13, wind_degree: 240, wind_dir: 'WSW', pressure_mb: 1015, pressure_in: 29.97, precip_mm: 0, precip_in: 0, humidity: 87, cloud: 100, feelslike_c: 4.6, feelslike_f: 40.3, vis_km: 10, vis_miles: 6, uv: 0.4, gust_mph: 11.5, gust_kph: 18.5 } } };
    if (req.path === '/v1/forecast.json') {
      const n = Number(q.get('days'));
      if (!(n >= 1 && n <= 14)) return { status: 400, json: { error: { code: 9999, message: 'Invalid days' } } };
      return { json: { location: location(p), current: {}, forecast: { forecastday: Array.from({ length: n }, (_, k) => day(new Date(Date.UTC(2026, 11, 28 + k)).toISOString().slice(0, 10), [])) } } };
    }
    if (req.path === '/v1/history.json') {
      const dt = q.get('dt'); const end = q.get('end_dt') || dt;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dt) || end < dt || Date.parse(end) - Date.parse(dt) > 30 * 86400000) return { status: 400, json: { error: { code: 1007, message: 'Invalid dt or end_dt.' } } };
      const list = Array.from({ length: days }, (_, k) => new Date(Date.UTC(2026, 11, 20 + k)).toISOString().slice(0, 10)).filter((d) => d >= dt && d <= end);
      return { json: { location: location(p), forecast: { forecastday: list.map((d) => { const k = Number(d.slice(8)) - 20; return day(d, [hour(Date.parse(d), 3 + k), hour(Date.parse(d) + 12 * 3600000, 8 + k)]); }) } } };
    }
    return { status: 400, json: { error: { code: 1005, message: 'API request url is invalid.' } } };
  };
  return { handler, advance: () => { days = 5; } };
};

module.exports = { createWeatherApi, ORIGIN, KEY };
