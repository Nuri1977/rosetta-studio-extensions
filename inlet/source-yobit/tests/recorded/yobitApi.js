'use strict';
// Recorded YoBit public API v3 for the tests, written by hand in the shape of
// the documented API (yobit.net/en/api: /info, /ticker/{pairs} and
// /trades/{pair}, answers keyed by pair, trades newest first); NOT captured
// from the real service. The prices are made up.

const ORIGIN = 'https://yobit.net';
const P = '/api/3';
const s = (h, m) => Date.UTC(2026, 11, 27, h, m) / 1000;

const createYobitApi = () => {
  const trades = { btc_usd: [{ type: 'ask', price: 95000.5, amount: 0.01, tid: 9002, timestamp: s(9, 1) }, { type: 'bid', price: 95000, amount: 0.02, tid: 9001, timestamp: s(9, 0) }], eth_btc: [{ type: 'bid', price: 0.0357, amount: 1.5, tid: 401, timestamp: s(8, 30) }] };
  const info = { decimal_places: 8, min_price: 0.00000001, max_price: 1000000, min_amount: 0.0001, min_total: 0.0001, hidden: 0, fee: 0.2, fee_buyer: 0.2, fee_seller: 0.2 };
  const ticker = { btc_usd: { high: 95500, low: 93800, avg: 94650, vol: 1200000, vol_cur: 12.7, last: 95000.5, buy: 95000, sell: 95001, updated: s(9, 2) }, eth_btc: { high: 0.036, low: 0.035, avg: 0.0355, vol: 3.2, vol_cur: 90, last: 0.0357, buy: 0.0356, sell: 0.0358, updated: s(9, 2) } };
  const handler = (req) => {
    const op = req.path.slice(P.length);
    if (op === '/info') return { json: { server_time: s(9, 3), pairs: { btc_usd: info, eth_btc: { ...info, fee: 0.1 }, ltc_btc: info } } };
    let m = /^\/ticker\/([a-z0-9_-]+)$/.exec(op);
    if (m) {
      const want = m[1].split('-'); const bad = want.filter((p) => !ticker[p]);
      if (bad.length && req.query.get('ignore_invalid') !== '1') return { json: { success: 0, error: `Invalid pair name: ${bad[0]}` } };
      return { json: Object.fromEntries(want.filter((p) => ticker[p]).map((p) => [p, ticker[p]])) };
    }
    m = /^\/trades\/([a-z0-9_]+)$/.exec(op);
    if (m) return trades[m[1]] ? { json: { [m[1]]: trades[m[1]] } } : { json: { success: 0, error: `Invalid pair name: ${m[1]}` } };
    return { status: 404, json: { success: 0, error: 'Not found' } };
  };
  return { handler, advance: () => { trades.btc_usd.unshift({ type: 'bid', price: 95010, amount: 0.01, tid: 9003, timestamp: s(9, 5) }); ticker.btc_usd = { ...ticker.btc_usd, last: 95010, updated: s(9, 6) }; } };
};

module.exports = { createYobitApi, ORIGIN };
