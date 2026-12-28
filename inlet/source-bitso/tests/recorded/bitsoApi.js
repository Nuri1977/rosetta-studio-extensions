'use strict';
// Recorded Bitso answers for the tests, written by hand in the shape of the
// Bitso public API documentation (docs.bitso.com); NOT captured from the
// real service. Every price and trade in it is made up.
//
// /v3/available_books lists every book; /v3/ticker?book= gives one ticker;
// /v3/trades?book=&sort=desc&limit=&marker= gives trades newest first, the
// ones older than the trade id in marker. Answers are { success, payload },
// and an unknown book is { success: false, error: { code, message } }.

const ORIGIN = 'https://api.bitso.com';
const M = 600000;

const createBitsoApi = (startMs) => {
  const PRICES = { btc_mxn: 1700000, eth_mxn: 60000 };
  let last = startMs + 431 * M;
  const bad = { status: 400, json: { success: false, error: { code: '0301', message: 'Unknown OrderBook' } } };
  const iso = (t) => new Date(t).toISOString().slice(0, 19) + '+0000';
  const handler = (req) => {
    if (req.path === '/v3/available_books') return { json: { success: true, payload: Object.keys({ ...PRICES, usd_mxn: 1 }).map((b) => ({ book: b, minimum_amount: '0.00001', maximum_amount: '500', minimum_price: '10', maximum_price: '20000000', minimum_value: '10', maximum_value: '10000000', tick_size: '0.01', default_chart: 'tradingview', fees: { flat_rate: { maker: '0.500', taker: '0.650' }, structure: [] } })) } };
    const b = req.query.get('book');
    if (!PRICES[b]) return bad;
    if (req.path === '/v3/ticker') return { json: { success: true, payload: { book: b, volume: '22.3', high: String(PRICES[b] * 1.02), last: String(PRICES[b]), low: String(PRICES[b] * 0.98), vwap: String(PRICES[b] * 1.001), ask: String(PRICES[b] + 5), bid: String(PRICES[b] - 5), created_at: iso(last), change_24: '1200', rolling_average_change: { 6: '0.11' } } } };
    if (req.path !== '/v3/trades') return { status: 404, json: { success: false, error: { code: '0201', message: 'Not found' } } };
    const limit = Number(req.query.get('limit') || 25);
    if (limit > 100) return { status: 400, json: { success: false, error: { code: '0302', message: 'limit must be at most 100' } } };
    const off = b === 'btc_mxn' ? 0 : 1;
    const marker = req.query.get('marker') ? Number(req.query.get('marker')) : Infinity;
    const out = [];
    for (let t = last; t >= startMs - 200 * M && out.length < limit; t -= M) {
      const tid = (t / M) * 2 + off;
      if (tid < marker) out.push({ book: b, created_at: iso(t), amount: '0.0125', maker_side: (t / M) % 2 ? 'buy' : 'sell', price: String(PRICES[b] + ((t / M) % 50)), tid });
    }
    return { json: { success: true, payload: out } };
  };
  const advance = () => { last += 30 * M; };
  return { handler, advance };
};

module.exports = { createBitsoApi, ORIGIN };
