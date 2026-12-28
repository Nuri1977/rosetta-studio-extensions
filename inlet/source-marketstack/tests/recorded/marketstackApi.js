'use strict';
// Recorded Marketstack API for the tests, written by hand in the shape of the
// Marketstack API v2 documentation (marketstack.com/documentation_v2); NOT
// captured from the real API. Every value in it is made up.
//
// access_key goes in the query on api.marketstack.com/v2. Lists answer
// { pagination: { limit, offset, count, total }, data: [...] } and page with
// limit and offset; /eod, /dividends and /splits take symbols, date_from and
// sort, and give dates as 2026-12-18T00:00:00+0000. /tickers/{symbol} answers
// one ticker. A bad key answers 401 { error: { code, message } }.

const ORIGIN = 'https://api.marketstack.com';
const KEY = 'ms0123456789abcdef0123456789abcd';

const createMarketstackApi = () => {
  let calls = 0;
  let days = 3;
  const page = (rows, q) => { const offset = Number(q.get('offset') || 0); const limit = Number(q.get('limit') || 100); return { json: { pagination: { limit, offset, count: Math.min(limit, Math.max(0, rows.length - offset)), total: rows.length }, data: rows.slice(offset, offset + limit) } }; };
  const handler = (req) => {
    const q = req.query;
    if (q.get('access_key') !== KEY) return { status: 401, json: { error: { code: 'invalid_access_key', message: 'You have not supplied a valid API Access Key.' } } };
    calls += 1;
    if (calls === 4) return { status: 429, json: { error: { code: 'rate_limit_reached', message: 'You have exceeded the maximum rate limitation allowed on your subscription plan.' } } };
    const sym = q.get('symbols'); const from = q.get('date_from');
    const dated = (rows) => (q.get('sort') === 'ASC' && /^\d{4}-\d\d-\d\d$/.test(from || '') ? page(rows.filter((r) => r.date.slice(0, 10) >= from), q) : { status: 422, json: { error: { code: 'validation_error', message: 'bad sort or date_from' } } });
    if (req.path === '/v2/eod') return dated(Array.from({ length: days }, (_, k) => { const p = (sym === 'AAPL' ? 190 : 410) + k; return { open: p, high: p + 2, low: p - 1, close: p + 1, volume: 50000000 + k, adj_high: p + 2, adj_low: p - 1, adj_close: p + 1, adj_open: p, adj_volume: 50000000 + k, split_factor: 1, dividend: 0, symbol: sym, exchange: 'XNAS', date: `2026-12-${String(18 + k).padStart(2, '0')}T00:00:00+0000` }; }));
    if (req.path === '/v2/dividends') return dated(sym === 'AAPL' ? [{ date: '2026-11-10T00:00:00+0000', dividend: 0.26, symbol: 'AAPL' }, { date: '2026-12-19T00:00:00+0000', dividend: 0.27, symbol: 'AAPL' }] : []);
    if (req.path === '/v2/splits') return dated(sym === 'MSFT' ? [{ date: '2026-12-01T00:00:00+0000', split_factor: 2, symbol: 'MSFT' }] : []);
    if (req.path.startsWith('/v2/tickers/')) {
      const s = req.path.split('/').pop();
      return { json: { name: s === 'AAPL' ? 'Apple Inc' : 'Microsoft Corporation', ticker: s, has_intraday: false, has_eod: true, stock_exchange: { name: 'NASDAQ Stock Exchange', acronym: 'NASDAQ', mic: 'XNAS', country: 'USA', country_code: 'US', city: 'New York', website: 'www.nasdaq.com' } } };
    }
    if (req.path === '/v2/exchanges') return page([{ name: 'NASDAQ Stock Exchange', acronym: 'NASDAQ', mic: 'XNAS', country: 'USA', country_code: 'US', city: 'New York', website: 'www.nasdaq.com', timezone: { timezone: 'America/New_York', abbr: 'EST', abbr_dst: 'EDT' } }, { name: 'New York Stock Exchange', acronym: 'NYSE', mic: 'XNYS', country: 'USA', country_code: 'US', city: 'New York', website: 'www.nyse.com', timezone: { timezone: 'America/New_York', abbr: 'EST', abbr_dst: 'EDT' } }], q);
    if (req.path === '/v2/currencies') return page([{ code: 'USD', symbol: '$', name: 'US Dollar' }, { code: 'EUR', symbol: '€', name: 'Euro' }, { code: 'GBP', symbol: '£', name: 'British Pound' }], q);
    if (req.path === '/v2/timezones') return page([{ timezone: 'America/New_York', abbr: 'EST', abbr_dst: 'EDT' }, { timezone: 'Europe/London', abbr: 'GMT', abbr_dst: 'BST' }], q);
    return { status: 404, json: { error: { code: 'invalid_api_function', message: 'This API Function does not exist.' } } };
  };
  return { handler, advance: () => { days = 5; } };
};

module.exports = { createMarketstackApi, ORIGIN, KEY };
