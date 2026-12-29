'use strict';
// Recorded Open Exchange Rates answers for the tests, written by hand in the
// shape of the Open Exchange Rates API documentation
// (docs.openexchangerates.org); NOT captured from a real account. The rates
// are made up.
//
// latest.json and historical/YYYY-MM-DD.json are { disclaimer, license,
// timestamp, base, rates: { CODE: rate } }; currencies.json is { CODE: name };
// usage.json is { status, data: { app_id, status, plan, usage } }. A bad App ID
// is a 401 { error, status, message, description }. One 429 on the way.

const ORIGIN = 'https://openexchangerates.org';
const KEY = 'recorded00000000000000000000aaaa';
const DAY = 86400000;
const ALL = { EUR: 0.9, GBP: 0.8, JPY: 150, CHF: 0.88, MKD: 55.4 };

const createOpenExchangeRatesApi = (today) => {
  let calls = 0;
  let bump = 0;
  const answer = (t, req) => {
    const want = (req.query.get('symbols') || '').split(',').filter(Boolean);
    const rates = Object.fromEntries(Object.entries(ALL).filter(([c]) => !want.length || want.includes(c)).map(([c, r]) => [c, r + (t % 7) / 1000]));
    return { json: { disclaimer: 'Usage subject to terms', license: 'https://openexchangerates.org/license', timestamp: Math.floor(t / 1000) + 3600, base: req.query.get('base') || 'USD', rates } };
  };
  const handler = (req) => {
    if (req.query.get('app_id') !== KEY) return { status: 401, json: { error: true, status: 401, message: 'invalid_app_id', description: 'Invalid App ID provided.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: true, status: 429, message: 'too_many_requests', description: 'Slow down.' } };
    if (req.path === '/api/latest.json') return answer(today, req);
    const h = req.path.match(/^\/api\/historical\/(\d{4}-\d{2}-\d{2})\.json$/);
    if (h) {
      const t = Date.parse(`${h[1]}T00:00:00Z`);
      if (t >= today) return { status: 400, json: { error: true, status: 400, message: 'not_available', description: 'Historical rates for the requested date are not available.' } };
      return answer(t + bump, req);
    }
    if (req.path === '/api/currencies.json') return { json: { USD: 'United States Dollar', EUR: 'Euro', GBP: 'British Pound Sterling', JPY: 'Japanese Yen', CHF: 'Swiss Franc', MKD: 'Macedonian Denar' } };
    if (req.path === '/api/usage.json') return { json: { status: 200, data: { app_id: KEY, status: 'active', plan: { name: 'Developer', quota: '10000 requests / month', update_frequency: '3600s', features: { base: true, symbols: true, experimental: true, 'time-series': false, convert: false } }, usage: { requests: 1234, requests_quota: 10000, requests_remaining: 8766, days_elapsed: 27, days_remaining: 4, daily_average: 45 } } } };
    return { status: 404, json: { error: true, status: 404, message: 'not_found', description: 'Not found.' } };
  };
  const advance = () => { bump = 7 * DAY; };
  return { key: KEY, handler, advance };
};

module.exports = { createOpenExchangeRatesApi, ORIGIN };
