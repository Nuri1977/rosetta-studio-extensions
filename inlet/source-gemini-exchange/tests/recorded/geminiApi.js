'use strict';
// Recorded Gemini market data API for the tests, written by hand in the shape
// of its documentation (docs.gemini.com, REST market data); NOT captured from
// the real API. Every value in it is made up.
//
// Market data needs no key. /v1/symbols lists symbols in lower case;
// /v1/symbols/details/<symbol> and /v2/ticker/<symbol> answer one object;
// /v2/candles/<symbol>/1day answers lists of numbers, newest first. An unknown
// symbol is HTTP 400 { result: "error", reason, message }.

const ORIGIN = 'https://api.gemini.com';
const KNOWN = ['btcusd', 'ethusd', 'solusd'];
const DAY = 86400000;

const createGeminiApi = () => {
  let days = 3;
  let calls = 0;
  const bad = (s) => ({ status: 400, json: { result: 'error', reason: 'InvalidSymbol', message: `Supplied value '${s}' is not a valid symbol` } });
  const handler = (req) => {
    calls += 1;
    if (calls === 6) return { status: 429, json: { result: 'error', reason: 'RateLimited', message: 'Requests were made too frequently' } };
    if (req.path === '/v1/symbols') return { json: KNOWN };
    let m = /^\/v1\/symbols\/details\/([a-z]+)$/.exec(req.path);
    if (m) {
      if (!KNOWN.includes(m[1])) return bad(m[1]);
      return { json: { symbol: m[1].toUpperCase(), base_currency: m[1].slice(0, 3).toUpperCase(), quote_currency: 'USD', tick_size: 1e-8, quote_increment: 0.01, min_order_size: '0.00001', status: 'open', wrap_enabled: false, product_type: 'spot', contract_type: 'vanilla', contract_price_currency: 'USD' } };
    }
    m = /^\/v2\/ticker\/([a-z]+)$/.exec(req.path);
    if (m) {
      if (!KNOWN.includes(m[1])) return bad(m[1]);
      const b = m[1] === 'btcusd' ? 95000 : 3300;
      return { json: { symbol: m[1].toUpperCase(), open: String(b), high: String(b + 400), low: String(b - 300), close: String(b + 120), changes: [String(b + 120), String(b + 80), String(b + 10)], bid: String(b + 119.5), ask: String(b + 120.5) } };
    }
    m = /^\/v2\/candles\/([a-z]+)\/(\w+)$/.exec(req.path);
    if (m) {
      if (!KNOWN.includes(m[1])) return bad(m[1]);
      if (m[2] !== '1day') return { status: 400, json: { result: 'error', reason: 'InvalidTimeframe', message: 'Invalid time frame' } };
      const b = m[1] === 'btcusd' ? 95000 : 3300;
      const rows = Array.from({ length: days }, (_, k) => [Date.UTC(2026, 11, 20 + k), b + k * 10, b + k * 10 + 50, b + k * 10 - 50, b + k * 10 + 5, 123.45 + k]);
      rows.unshift([Date.UTC(2026, 10, 1), b - 900, b - 850, b - 950, b - 895, 99]);
      return { json: rows.reverse() };
    }
    return { status: 404, json: { result: 'error', reason: 'NotFound', message: 'Not found' } };
  };
  return { handler, advance: () => { days = 5; } };
};

module.exports = { createGeminiApi, ORIGIN };
