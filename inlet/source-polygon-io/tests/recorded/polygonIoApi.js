'use strict';
// Recorded Polygon.io REST API for the tests, written by hand in the shape of
// the documented API (polygon.io/docs: /v3/reference/tickers and dividends
// paged with an absolute next_url, /v3/reference/exchanges,
// /v2/aggs/ticker/{ticker}/range/1/day/{from}/{to} with bars timed in
// milliseconds, answers as { status, results }, errors as { status: 'ERROR',
// error }); NOT captured from the real service. The figures are made up.

const ORIGIN = 'https://api.polygon.io';
const KEY = 'pk_test_123';
const day = (d) => Date.UTC(2026, 11, d, 5);

const createPolygonIoApi = () => {
  const bars = { AAPL: [{ v: 50000000, vw: 251.2, o: 250, c: 252, h: 253, l: 249.5, t: day(23), n: 600000 }, { v: 30000000, vw: 252.4, o: 252, c: 253, h: 254, l: 251, t: day(24), n: 400000 }], MSFT: [{ v: 20000000, vw: 480.5, o: 480, c: 481, h: 483, l: 479, t: day(24), n: 300000 }] };
  const ticker = (t, name, extra = {}) => ({ ticker: t, name, market: 'stocks', locale: 'us', primary_exchange: 'XNAS', type: 'CS', active: true, currency_name: 'usd', cik: '0000320193', composite_figi: 'BBG000B9XRY4', share_class_figi: 'BBG001S5N8V8', last_updated_utc: '2026-12-27T00:00:00Z', ...extra });
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { status: 'ERROR', request_id: 'r1', error: 'Unknown API Key' } };
    if (req.path === '/v3/reference/exchanges') return { json: { status: 'OK', request_id: 'r2', count: 2, results: [{ id: 10, type: 'exchange', asset_class: 'stocks', locale: 'us', name: 'New York Stock Exchange', acronym: 'NYSE', mic: 'XNYS', operating_mic: 'XNYS', participant_id: 'N', url: 'https://www.nyse.com' }, { id: 12, type: 'exchange', asset_class: 'stocks', locale: 'us', name: 'Nasdaq', mic: 'XNAS', operating_mic: 'XNAS', participant_id: 'Q', url: 'https://www.nasdaq.com' }] } };
    if (req.path === '/v3/reference/tickers') {
      if (req.query.get('cursor') === 'YWN0aXZlPXRydWU') return { json: { status: 'OK', count: 1, results: [ticker('MSFT', 'Microsoft Corp.', { cik: '0000789019' })] } };
      if (req.query.get('market') !== 'stocks') return { json: { status: 'OK', count: 0, results: [] } };
      return { json: { status: 'OK', count: 1, next_url: `${ORIGIN}/v3/reference/tickers?cursor=YWN0aXZlPXRydWU`, results: [ticker('AAPL', 'Apple Inc.')] } };
    }
    const m = req.path.match(/^\/v2\/aggs\/ticker\/([^/]+)\/range\/1\/day\/(\d{4}-\d{2}-\d{2})\/(\d{4}-\d{2}-\d{2})$/);
    if (m) {
      const from = Date.parse(`${m[2]}T00:00:00Z`);
      const results = (bars[m[1]] || []).filter((b) => b.t >= from);
      return { json: { ticker: m[1], queryCount: results.length, resultsCount: results.length, adjusted: true, results, status: 'OK', request_id: 'r3', count: results.length } };
    }
    if (req.path === '/v3/reference/dividends') {
      if (req.query.get('ticker') !== 'AAPL' || !(req.query.get('ex_dividend_date.gte') <= '2026-11-10')) return { json: { status: 'OK', results: [] } };
      return { json: { status: 'OK', results: [{ id: 'E8e3c4f794613e9205e2f178a36c53fcc57cdabb55e1988c87b33f9e52e221444', cash_amount: 0.26, currency: 'USD', declaration_date: '2026-10-30', dividend_type: 'CD', ex_dividend_date: '2026-11-10', frequency: 4, pay_date: '2026-11-13', record_date: '2026-11-10', ticker: 'AAPL' }] } };
    }
    return { status: 404, json: { status: 'NOT_FOUND', message: 'Not found' } };
  };
  return { handler, advance: () => { bars.AAPL[1] = { ...bars.AAPL[1], c: 253.5 }; } };
};

module.exports = { createPolygonIoApi, ORIGIN, KEY };
