'use strict';
// Code the BitMart config cannot say on its own. BitMart's v3 market answers
// put each row in a list of values (data: [[...], ...]); these name the parts.
//
// - tickers(body): [symbol, last, v_24h, qv_24h, open_24h, high_24h, low_24h,
//   fluctuation, bid_px, bid_sz, ask_px, ask_sz, ts]
// - trades(body): [symbol, ts, price, size, side]
// - klines(body): [t, o, h, l, c, v, qv]

const rows = (body, names) => ((body && Array.isArray(body.data)) ? body.data.filter(Array.isArray).map((r) => Object.fromEntries(names.map((n, i) => [n, r[i]]))) : []);
const tickers = (body) => rows(body, ['symbol', 'last', 'v_24h', 'qv_24h', 'open_24h', 'high_24h', 'low_24h', 'fluctuation', 'bid_px', 'bid_sz', 'ask_px', 'ask_sz', 'ts']);
const trades = (body) => rows(body, ['symbol', 'ts', 'price', 'size', 'side']);
const klines = (body) => rows(body, ['t', 'o', 'h', 'l', 'c', 'v', 'qv']).map((k) => ({ ...k, t: Number(k.t) }));

module.exports = { tickers, trades, klines };
