'use strict';
// Recorded WazirX answers for the tests, written by hand in the shape of the
// WazirX public API documentation (docs.wazirx.com); NOT captured from the
// real service. Every price and trade in it is made up.
//
// /sapi/v1/exchangeInfo gives { timezone, serverTime, symbols };
// /sapi/v1/tickers/24hr every ticker, /sapi/v1/ticker/24hr?symbol= one;
// /sapi/v1/trades?symbol=&limit= the latest trades (at most 1,000), newest
// first. An unknown symbol is 400 { code, message }.

const ORIGIN = 'https://api.wazirx.com';
const M = 60000;

const createWazirxApi = (nowMs) => {
  const P = { btcinr: ['btc', 'inr', 8200000], usdtinr: ['usdt', 'inr', 88], ethusdt: ['eth', 'usdt', 3400] };
  let last = nowMs - 2000 * M;
  const tick = (s) => ({ symbol: s, baseAsset: P[s][0], quoteAsset: P[s][1], openPrice: String(P[s][2] * 0.99), lowPrice: String(P[s][2] * 0.98), highPrice: String(P[s][2] * 1.02), lastPrice: String(P[s][2]), volume: '12.5', bidPrice: String(P[s][2] - 1), askPrice: String(P[s][2] + 1), at: last });
  const handler = (req) => {
    const p = req.path.replace('/sapi/v1', '');
    if (p === '/exchangeInfo') return { json: { timezone: 'UTC', serverTime: last, symbols: Object.entries(P).map(([s, [b, q]]) => ({ symbol: s, status: 'trading', baseAsset: b, quoteAsset: q, baseAssetPrecision: 5, quoteAssetPrecision: 0, orderTypes: ['limit', 'stop_limit'], isSpotTradingAllowed: true, filters: [{ filterType: 'PRICE_FILTER', minPrice: '1', tickSize: '1' }] })) } };
    if (p === '/tickers/24hr') return { json: Object.keys(P).map(tick) };
    const s = req.query.get('symbol');
    if (!P[s]) return { status: 400, json: { code: 2000, message: `Invalid symbol ${s}` } };
    if (p === '/ticker/24hr') return { json: tick(s) };
    if (p !== '/trades') return { status: 404, json: { code: 404, message: 'Not found' } };
    const n = Math.min(Number(req.query.get('limit') || 500), 1000);
    const off = Object.keys(P).indexOf(s);
    const out = [];
    for (let t = last, i = 0; i < n; t -= M, i += 1) out.push({ id: (t / M) * 3 + off, price: String(P[s][2] + (t / M) % 11), qty: '0.002', quoteQty: String((P[s][2] + (t / M) % 11) * 0.002), time: t, isBuyerMaker: (t / M) % 2 === 1 });
    return { json: out };
  };
  const advance = () => { last += 25 * M; };
  return { handler, advance };
};

module.exports = { createWazirxApi, ORIGIN };
