'use strict';
// Recorded PurpleAir API for the tests, written by hand in the shape of the
// documented API (api.purpleair.com, v1: GET /keys, GET /sensors with
// show_only and fields, GET /sensors/{index}/history, answers as a fields list
// and rows of values); NOT captured from the real API. The sensors and
// readings in it are made up.

const ORIGIN = 'https://api.purpleair.com';
const KEY = 'demo-read-key';
const H = 3600;
const t0 = Math.floor(Date.parse('2026-12-20T00:00:00Z') / 1000);
const reading = (i, pm) => [t0 + i * H, 60 + i, 45 + i, 1012.5, pm - 1, pm, pm + 0.4, pm + 2, pm - 0.5];

const createPurpleAirApi = () => {
  const history = { 131075: [reading(0, 8.1), reading(1, 9.4)], 98765: [reading(0, 3.2)] };
  const base = (extra) => ({ api_version: 'V1.1.0-0.0.70', time_stamp: Math.floor(Date.now() / 1000), data_time_stamp: Math.floor(Date.now() / 1000), ...extra });
  const handler = (req) => {
    if (req.headers['x-api-key'] !== KEY) return { status: 403, json: base({ error: 'ApiKeyInvalidError', description: 'The provided api_key was not valid.' }) };
    if (req.path === '/v1/keys') return { json: base({ api_key_type: 'READ' }) };
    if (req.path === '/v1/sensors') {
      const fields = ['sensor_index', ...req.query.get('fields').split(',')];
      const sensors = { 131075: { name: 'Demo Backyard', location_type: 0, private: 0, latitude: 47.61, longitude: -122.33, altitude: 180, model: 'PA-II', hardware: '2.0+BME280+PMSX003-B+PMSX003-A', firmware_version: '7.04', date_created: 1600000000, last_modified: 1700000000, last_seen: t0 + 2 * H, uptime: 86400, rssi: -60, confidence: 100, humidity: 61, temperature: 46, pressure: 1012.5, 'pm2.5': 9.4, 'pm2.5_10minute': 9.0, 'pm2.5_60minute': 8.7 },
        98765: { name: 'Demo Office', location_type: 1, private: 0, latitude: 47.6, longitude: -122.3, altitude: 60, model: 'PA-I-Indoor', hardware: '1.0+PMSX003-A', firmware_version: '7.02', date_created: 1650000000, last_modified: 1690000000, last_seen: t0, uptime: 3600, rssi: -70, confidence: 100, humidity: 35, temperature: 72, pressure: 1011, 'pm2.5': 3.2, 'pm2.5_10minute': 3.1, 'pm2.5_60minute': 3.0 } };
      const want = req.query.get('show_only').split(',');
      return { json: base({ fields, data: want.filter((w) => sensors[w]).map((w) => fields.map((f) => (f === 'sensor_index' ? Number(w) : sensors[w][f] ?? null))) }) };
    }
    const m = req.path.match(/^\/v1\/sensors\/(\d+)\/history$/);
    if (m && history[m[1]]) {
      const a = Number(req.query.get('start_timestamp')); const b = Number(req.query.get('end_timestamp'));
      if (req.query.get('average') !== '60' || b - a > 14 * 86400) return { status: 400, json: base({ error: 'InvalidTimestampSpanError', description: 'The time span is too long for the average.' }) };
      return { json: base({ sensor_index: Number(m[1]), start_timestamp: a, end_timestamp: b, average: 60, fields: ['time_stamp', 'humidity', 'temperature', 'pressure', 'pm1.0_atm', 'pm2.5_atm', 'pm2.5_cf_1', 'pm10.0_atm', 'pm2.5_alt'], data: history[m[1]].filter((r) => r[0] >= a && r[0] < b).reverse() }) };
    }
    return { status: 404, json: base({ error: 'NotFoundError', description: 'Cannot find a sensor with the provided parameters.' }) };
  };
  return { handler, advance: () => { history[131075].push(reading(2, 12.0), reading(3, 11.2)); history[98765].push(reading(1, 3.5)); } };
};

module.exports = { createPurpleAirApi, ORIGIN, KEY };
