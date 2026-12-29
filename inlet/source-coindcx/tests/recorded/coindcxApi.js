'use strict';
// Recorded CoinDCX answers for the tests, written by hand in the shape of the
// CoinDCX public API documentation (docs.coindcx.com); NOT captured from the
// real service. Every price and trade in it is made up.
//
// api.coindcx.com/exchange/v1/markets_details and /exchange/ticker give
// lists; public.coindcx.com/market_data/trade_history?pair=&limit= gives the
// latest trades as { p, q, s, T, m }, newest first, at most 500. An unknown
// pair is 422 { code, message, status }.

const API = 'https://api.coindcx.com';
const PUBLIC = 'https://public.coindcx.com';
const M = 60000;

const createCoindcxApi = (nowMs) => {
  const P = { 'B-BTC_USDT': ['BTCUSDT', 'BTC', 'USDT', 'B', 97000], 'I-BTC_INR': ['BTCINR', 'BTC', 'INR', 'I', 8200000], 'B-ETH_USDT': ['ETHUSDT', 'ETH', 'USDT', 'B', 3400] };
  let last = nowMs - 600 * M;
  const api = (req) => {
    if (req.path === '/exchange/v1/markets_details') return { json: Object.entries(P).map(([pair, [sym, tgt, base, ec]]) => ({ coindcx_name: sym, base_currency_short_name: base, target_currency_short_name: tgt, target_currency_name: tgt === 'BTC' ? 'Bitcoin' : 'Ethereum', base_currency_name: base, min_quantity: 0.00001, max_quantity: 9000, max_quantity_market: 900, min_price: 0.01, max_price: 10000000, min_notional: 1, base_currency_precision: 2, target_currency_precision: 5, step: 0.00001, order_types: ['market_order', 'limit_order'], symbol: `${tgt}${base}`, ecode: ec, bo_sl_safety_percent: null, max_leverage: 5, max_leverage_short: null, pair, status: 'active' })) };
    if (req.path === '/exchange/ticker') return { json: Object.entries(P).map(([, [sym, , , , px]]) => ({ market: sym, change_24_hour: '-0.41', high: String(px * 1.01), low: String(px * 0.99), volume: '1234.5', last_price: String(px), bid: String(px - 1), ask: String(px + 1), timestamp: Math.floor(last / 1000) })) };
    return { status: 404, json: { code: 404, message: 'Not found', status: 'error' } };
  };
  const pub = (req) => {
    if (req.path !== '/market_data/trade_history') return { status: 404, json: { code: 404, message: 'Not found', status: 'error' } };
    const pair = req.query.get('pair');
    if (!P[pair]) return { status: 422, json: { code: 422, message: `Invalid pair ${pair}`, status: 'error' } };
    const n = Math.min(Number(req.query.get('limit') || 30), 500);
    const out = [];
    for (let t = last, i = 0; i < n; t -= M, i += 1) out.push({ p: P[pair][4] + (t / M) % 7, q: 0.001 * (1 + ((t / M) % 3)), s: P[pair][0], T: t, m: (t / M) % 2 === 0 });
    return { json: out };
  };
  const advance = () => { last += 30 * M; };
  return { origins: { [API]: api, [PUBLIC]: pub }, advance };
};

module.exports = { createCoindcxApi };
