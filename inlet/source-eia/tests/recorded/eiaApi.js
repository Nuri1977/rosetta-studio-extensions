'use strict';
// Recorded EIA answers for the tests, written by hand in the shape of the EIA
// API v2 documentation (eia.gov/opendata/documentation.php); NOT captured
// from the real service. Every number in it is made up.
//
// Answers are { response: { ... }, request: { ... }, apiVersion }; data comes
// in response.data with values as text and "<column>-units" fields, at most
// 5,000 rows a request. A bad key is a 403 { error: { code, message } }.
// One 429 on the way.

const ORIGIN = 'https://api.eia.gov';
const KEY = 'sample-key';

const createEiaApi = () => {
  let calls = 0;
  const months = [];
  for (let y = 2024; y <= 2026; y += 1) for (let m = 1; m <= 12; m += 1) if (y < 2026 || m <= 10) months.push(`${y}-${String(m).padStart(2, '0')}`);
  const states = [['CO', 'Colorado'], ['TX', 'Texas'], ['MK', 'Sample State']];
  const sectors = [['RES', 'residential'], ['COM', 'commercial'], ['IND', 'industrial']];
  const rows = () => months.flatMap((period, i) => states.flatMap(([sid, sname]) => sectors.map(([cid, cname], j) => ({ period, stateid: sid, stateDescription: sname, sectorid: cid, sectorName: cname, price: String(10 + i / 10 + j), sales: String(1000 + i), customers: String(5000 + j), 'price-units': 'cents per kilowatt-hour', 'sales-units': 'million kilowatt hours', 'customers-units': 'number of customers' }))));
  const handler = (req) => {
    calls += 1;
    if (req.query.get('api_key') !== KEY) return { status: 403, json: { error: { code: 'API_KEY_INVALID', message: 'An invalid api_key was supplied.' } } };
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: { code: 'OVER_RATE_LIMIT', message: 'Too many requests' } } };
    if (req.path === '/v2/' || req.path === '/v2') return { json: { response: { id: '', name: 'EIA API', routes: [{ id: 'electricity', name: 'Electricity', description: 'EIA electricity survey data' }, { id: 'petroleum', name: 'Petroleum', description: 'EIA petroleum data' }, { id: 'natural-gas', name: 'Natural Gas', description: 'EIA natural gas data' }] } } };
    if (req.path === '/v2/electricity/retail-sales') return { json: { response: { id: 'retail-sales', name: 'Electricity Sales to Ultimate Customers', frequency: [{ id: 'monthly', description: 'One data point for each month.', query: 'M', format: 'YYYY-MM' }, { id: 'annual', description: 'One data point for each year.', query: 'A', format: 'YYYY' }], facets: [{ id: 'stateid', description: 'State / Census Region' }, { id: 'sectorid', description: 'Sector' }], data: { revenue: { alias: 'Revenue from Sales', units: 'million dollars' }, sales: { alias: 'Megawatthours Sold', units: 'million kilowatt hours' }, price: { alias: 'Average Price', units: 'cents per kilowatt-hour' }, customers: { alias: 'Number of Customers', units: 'number of customers' } } } } };
    if (req.path === '/v2/electricity/retail-sales/facet') return { json: { response: { totalFacets: 2, facets: [{ id: 'stateid', description: 'State / Census Region' }, { id: 'sectorid', description: 'Sector' }] } } };
    if (req.path === '/v2/electricity/retail-sales/data') {
      if (req.query.get('frequency') !== 'monthly' || req.query.get('sort[0][column]') !== 'period') return { status: 400, json: { error: { code: 'INVALID_PARAM', message: 'frequency and sort' } } };
      const cols = req.query.getAll('data[]');
      const start = req.query.get('start') || '';
      const all = rows().filter((r) => r.period >= start).map((r) => {
        const out = { period: r.period, stateid: r.stateid, stateDescription: r.stateDescription, sectorid: r.sectorid, sectorName: r.sectorName };
        for (const c of cols) { out[c] = r[c]; out[`${c}-units`] = r[`${c}-units`]; }
        return out;
      });
      const offset = Number(req.query.get('offset') || 0); const length = Math.min(Number(req.query.get('length') || 5000), 5000);
      return { json: { response: { total: String(all.length), dateFormat: 'YYYY-MM', frequency: 'monthly', data: all.slice(offset, offset + length) }, request: { command: req.path }, apiVersion: '2.1.8' } };
    }
    return { status: 404, json: { error: { code: 'NOT_FOUND', message: 'No route' } } };
  };
  return { handler, advance: () => { months.push('2026-11'); } };
};

module.exports = { createEiaApi, ORIGIN, KEY };
