'use strict';
// Recorded Energy-Charts answers for the tests, written by hand in the shape
// of the Energy-Charts API documentation (api.energy-charts.info); NOT
// captured from the real service. Every figure in it is made up.
//
// /public_power and /price take country or bzn, start and end, and answer
// with unix_seconds and lists of values in the same order (here hourly);
// /installed_power?time_step=yearly answers with time (years) and lists of
// GW. An unknown country is a 404 { detail }.

const ORIGIN = 'https://api.energy-charts.info';
const H = 3600;
const KINDS = ['Solar', 'Wind onshore', 'Fossil gas'];

const createEnergyApi = (today) => {
  let last = today; // seconds of the last value there is
  const handler = (req) => {
    const country = req.query.get('country');
    if (req.path !== '/price' && country !== 'de') return { status: 404, json: { detail: `No data for country ${country}` } };
    if (req.path === '/installed_power') return { json: { time: ['2023', '2024', '2025'], production_types: KINDS.map((name, k) => ({ name, data: [10 + k, 11 + k, k === 2 ? null : 12 + k] })), last_update: 1735000000, deprecated: false } };
    const from = Math.ceil(Date.parse(req.query.get('start')) / 1000 / H) * H;
    const to = Math.min(Date.parse(req.query.get('end')) / 1000, last);
    if (Number.isNaN(from) || Number.isNaN(to)) return { status: 422, json: { detail: 'start and end must be times' } };
    const times = []; for (let t = from; t <= to; t += H) times.push(t);
    if (req.path === '/public_power') return { json: { unix_seconds: times, production_types: KINDS.map((name, k) => ({ name, data: times.map((t) => (k === 0 && (t / H) % 24 < 6 ? null : 100 * (k + 1) + ((t / H) % 24))) })), deprecated: false } };
    if (req.path === '/price') {
      if (!['DE-LU', 'FR'].includes(req.query.get('bzn'))) return { status: 404, json: { detail: 'Unknown bidding zone' } };
      return { json: { license_info: 'CC BY 4.0', unix_seconds: times, price: times.map((t) => 50 + ((t / H) % 24)), unit: 'EUR / MWh', deprecated: false } };
    }
    return { status: 404, json: { detail: 'Not Found' } };
  };
  const advance = () => { last += 24 * H; };
  return { handler, advance };
};

module.exports = { createEnergyApi, ORIGIN };
