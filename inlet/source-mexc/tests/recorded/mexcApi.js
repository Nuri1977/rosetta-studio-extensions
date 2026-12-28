'use strict';
// Recorded MEXC spot market data API (v3) for the tests, written by hand in
// the shape of its documentation (mexcdevelop.github.io/apidocs/spot_v3_en);
// NOT captured from the real API. Every value in it is made up.
//
// Market data calls need no key. exchangeInfo takes symbols separated by
// commas; ticker/price and ticker/24hr take one symbol and answer one object;
// klines takes symbol, interval (1d), startTime (ms) and limit and answers
// lists, oldest first. A refused call is HTTP 400 { code, msg }.

const ORIGIN = 'https://api.mexc.com';
const KNOWN = ['BTCUSDT', 'ETHUSDT'];
const DAY = 86400000;

const createMexcApi = () => {
  let days = 3;
  let calls = 0;
  const bad = () => ({ status: 400, json: { code: -1121, msg: 'Invalid symbol.' } });
  const handler = (req) => {
    const q = req.query;
    calls += 1;
    if (calls === 5) return { status: 429, json: { code: 429, msg: 'Too Many Requests' } };
    const s = q.get('symbol');
    if (req.path === '/api/v3/ticker/price') return KNOWN.includes(s) ? { json: { symbol: s, price: s === 'BTCUSDT' ? '95000.1' : '3300.2' } } : bad();
    if (req.path === '/api/v3/exchangeInfo') {
      const want = (q.get('symbols') || '').split(',').filter(Boolean);
      if (!want.length || want.some((x) => !KNOWN.includes(x))) return bad();
      return { json: { timezone: 'CST', serverTime: 1766916000000, rateLimits: [], exchangeFilters: [], symbols: want.map((x) => ({ symbol: x, status: '1', baseAsset: x.replace('USDT', ''), baseAssetPrecision: 6, quoteAsset: 'USDT', quotePrecision: 2, quoteAssetPrecision: 2, baseCommissionPrecision: 6, quoteCommissionPrecision: 2, orderTypes: ['LIMIT', 'MARKET', 'LIMIT_MAKER'], isSpotTradingAllowed: true, isMarginTradingAllowed: false, quoteAmountPrecision: '5', baseSizePrecision: '0.000001', permissions: ['SPOT'], filters: [], maxQuoteAmount: '2000000', makerCommission: '0', takerCommission: '0.0005', fullName: x === 'BTCUSDT' ? 'Bitcoin' : 'Ethereum' })) } };
    }
    if (req.path === '/api/v3/ticker/24hr') {
      if (!KNOWN.includes(s)) return bad();
      const b = s === 'BTCUSDT' ? 95000 : 3300;
      return { json: { symbol: s, priceChange: '120.5', priceChangePercent: '0.0013', prevClosePrice: String(b - 120), lastPrice: String(b), bidPrice: String(b - 0.1), bidQty: '1.2', askPrice: String(b + 0.1), askQty: '0.8', openPrice: String(b - 120), highPrice: String(b + 500), lowPrice: String(b - 900), volume: '4321.5', quoteVolume: '410000000.5', openTime: 1766829600000, closeTime: 1766916000000, count: null } };
    }
    if (req.path === '/api/v3/klines') {
      const from = Number(q.get('startTime'));
      if (!KNOWN.includes(s)) return bad();
      if (q.get('interval') !== '1d' || !(from > 0)) return { status: 400, json: { code: -1121, msg: 'Invalid interval.' } };
      const base = s === 'BTCUSDT' ? 95000 : 3300;
      const rows = Array.from({ length: days }, (_, k) => { const t = Date.UTC(2026, 11, 20 + k); const b = base + k * 10; return [t, String(b), String(b + 50), String(b - 50), String(b + 5), '123.45', t + DAY - 1, '11728000.1']; }).filter((r) => r[0] >= from);
      return { json: rows };
    }
    return { status: 404, json: { code: 404, msg: 'Not Found' } };
  };
  return { handler, advance: () => { days = 5; } };
};

module.exports = { createMexcApi, ORIGIN };
