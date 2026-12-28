'use strict';
// Recorded Octopus Energy answers for the tests, written by hand in the shape
// of the Octopus Energy REST API documentation
// (developer.octopus.energy/rest/guides/endpoints); NOT captured from the
// real service. Every product, rate and reading in it is made up.
//
// Lists are { count, next, previous, results: [...] }, with next an absolute
// link or null. Products and tariffs are open; consumption needs the API key
// as the Basic auth user name, and a wrong one is a 401 { detail }.

const ORIGIN = 'https://api.octopus.energy';
const SLOT = 30 * 60000;
const KEY = 'sk_live_sample';

const createOctopusApi = (today) => {
  let last = today; // rates and readings run up to here
  const products = () => Array.from({ length: 130 }, (_, i) => ({ code: i ? `SAMPLE-${String(i).padStart(3, '0')}` : 'AGILE-24-10-01', direction: i % 4 ? 'IMPORT' : 'EXPORT', full_name: `Sample Tariff ${i}`, display_name: `Sample ${i}`, description: 'A made-up tariff', is_variable: i % 2 === 0, is_green: i % 3 === 0, is_tracker: false, is_prepay: false, is_business: false, is_restricted: false, term: i % 2 ? 12 : null, available_from: '2024-10-01T00:00:00+01:00', available_to: null, links: [], brand: 'OCTOPUS_ENERGY' }));
  const iso = (t) => new Date(t).toISOString().replace('.000', '');
  const rates = (from) => { const out = []; for (let t = last - SLOT; t >= Math.max(from, last - 200 * 48 * SLOT); t -= SLOT) out.push({ value_exc_vat: 20 + (t / SLOT) % 7, value_inc_vat: 21 + (t / SLOT) % 7, valid_from: iso(t), valid_to: iso(t + SLOT), payment_method: null }); return out; };
  const charges = (from) => { const out = []; for (let t = last - 86400000; t >= from; t -= 86400000) for (const pm of ['DIRECT_DEBIT', 'NON_DIRECT_DEBIT']) out.push({ value_exc_vat: 45, value_inc_vat: 47.25, valid_from: iso(t), valid_to: iso(t + 86400000), payment_method: pm }); return out; };
  const readings = (from) => { const out = []; for (let t = from; t < last; t += SLOT) out.push({ consumption: Number((0.1 + ((t / SLOT) % 9) / 10).toFixed(3)), interval_start: iso(t), interval_end: iso(t + SLOT) }); return out; };
  const list = (req, all, size) => {
    const page = Number(req.query.get('page') || 1); const n = Math.min(Number(req.query.get('page_size') || 100), size);
    const link = (k) => { const q = new URLSearchParams(req.query); q.set('page', String(k)); return `${ORIGIN}${req.path}?${q}`; };
    return { json: { count: all.length, next: page * n < all.length ? link(page + 1) : null, previous: page > 1 ? link(page - 1) : null, results: all.slice((page - 1) * n, page * n) } };
  };
  const since = (req) => { const v = req.query.get('period_from'); return v ? Date.parse(v) : 0; };
  const handler = (req) => {
    if (req.path === '/v1/products/') return list(req, products(), 100);
    let m = req.path.match(/^\/v1\/products\/AGILE-24-10-01\/electricity-tariffs\/E-1R-AGILE-24-10-01-C\/(standard-unit-rates|standing-charges)\/$/);
    if (m) return list(req, m[1] === 'standing-charges' ? charges(since(req)) : rates(since(req)), 1500);
    m = req.path.match(/^\/v1\/electricity-meter-points\/([^/]+)\/meters\/([^/]+)\/consumption\/$/);
    if (m) {
      const auth = req.headers.authorization || '';
      if (auth !== `Basic ${Buffer.from(`${KEY}:`).toString('base64')}`) return { status: 401, json: { detail: 'Invalid API key.' } };
      if (m[1] !== '1900000000001' || m[2] !== '21L1234567') return { status: 404, json: { detail: 'Not found.' } };
      return list(req, readings(since(req)), 25000);
    }
    return { status: 404, json: { detail: 'Not found.' } };
  };
  const advance = () => { last += 86400000; };
  return { handler, advance, KEY };
};

module.exports = { createOctopusApi, ORIGIN, SLOT, KEY };
