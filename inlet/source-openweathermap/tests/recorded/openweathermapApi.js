'use strict';
// Recorded OpenWeatherMap API for the tests, written by hand in the shape of the
// OpenWeatherMap API documentation (openweathermap.org/api); NOT captured from
// the real API. Every reading in it is made up.
//
// The key goes in the appid query parameter on api.openweathermap.org.
// /data/2.5/weather?q= answers one city's current weather; /data/2.5/forecast
// answers { list: [3 hour steps], city }; /geo/1.0/direct answers a list of
// places. A bad key answers 401 { cod: 401, message }; an unknown city 404.

const ORIGIN = 'https://api.openweathermap.org';
const CITIES = { 'Skopje,MK': { id: 785842, name: 'Skopje', country: 'MK', lat: 41.9965, lon: 21.4314 }, 'London,GB': { id: 2643743, name: 'London', country: 'GB', lat: 51.5085, lon: -0.1257 } };

const createOpenweathermapApi = () => {
  let calls = 0;
  let extra = 0;
  const handler = (req) => {
    const q = req.query;
    if (q.get('appid') !== 'owm-key') return { status: 401, json: { cod: 401, message: 'Invalid API key. Please see https://openweathermap.org/faq#error401 for more info.' } };
    calls += 1;
    if (calls === 3) return { status: 429, json: { cod: 429, message: 'Your account is temporary blocked due to exceeding of requests limitation of your subscription type.' } };
    const c = CITIES[q.get('q')];
    if (req.path === '/geo/1.0/direct') return { json: c ? [{ name: c.name, local_names: { en: c.name }, lat: c.lat, lon: c.lon, country: c.country, state: c.country === 'GB' ? 'England' : undefined }] : [] };
    if (!c) return { status: 404, json: { cod: '404', message: 'city not found' } };
    if (q.get('units') !== 'metric') return { status: 400, json: { cod: '400', message: 'wrong units' } };
    const dt = 1798365600 + extra * 3600;
    if (req.path === '/data/2.5/weather') return { json: { coord: { lon: c.lon, lat: c.lat }, weather: [{ id: 800, main: 'Clear', description: 'clear sky', icon: '01d' }], base: 'stations', main: { temp: c.country === 'MK' ? 2.5 + extra : 8.1, feels_like: 0.4, temp_min: 1, temp_max: 4, pressure: 1024, humidity: 70 }, visibility: 10000, wind: { speed: 1.5, deg: 250 }, clouds: { all: 0 }, dt, sys: { type: 2, id: 1, country: c.country, sunrise: 1798349000, sunset: 1798382000 }, timezone: 3600, id: c.id, name: c.name, cod: 200 } };
    if (req.path === '/data/2.5/forecast') return { json: { cod: '200', message: 0, cnt: 3, list: [0, 1, 2].map((k) => ({ dt: 1798376400 + (k + extra) * 10800, main: { temp: 3 + k, feels_like: 1, temp_min: 2, temp_max: 4, pressure: 1022, humidity: 75 }, weather: [{ id: 500, main: 'Rain', description: 'light rain', icon: '10d' }], clouds: { all: 90 }, wind: { speed: 3.2, deg: 200, gust: 5 }, visibility: 10000, pop: 0.6, rain: { '3h': 0.4 }, sys: { pod: 'd' }, dt_txt: '2027-01-01 12:00:00' })), city: { id: c.id, name: c.name, coord: { lat: c.lat, lon: c.lon }, country: c.country, timezone: 3600 } } };
    return { status: 404, json: { cod: '404', message: 'Internal error' } };
  };
  return { handler, advance: () => { extra = 1; } };
};

module.exports = { createOpenweathermapApi, ORIGIN };
