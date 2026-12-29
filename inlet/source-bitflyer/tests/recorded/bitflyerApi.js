'use strict';
// Recorded bitFlyer Lightning API for the tests, written by hand in the shape
// of the documented public API (lightning.bitflyer.com/docs: v1/gethealth,
// getmarkets, getticker, getexecutions with count/before/after, newest first,
// and getboardstate); NOT captured from the real service. Prices are made up.

const ORIGIN = 'https://api.bitflyer.com';
const P = '/v1';

const createBitflyerApi = () => {
  const execs = [];
  for (let i = 1; i <= 503; i += 1) execs.push({ id: 39287000 + i, side: i % 2 ? 'BUY' : 'SELL', price: 15000000 + i, size: 0.01, exec_date: new Date(Date.UTC(2026, 11, 27, 9) + i * 1000).toISOString().slice(0, -1), buy_child_order_acceptance_id: `JRF20261227-10000${i}-111111`, sell_child_order_acceptance_id: `JRF20261227-10000${i}-222222` });
  const handler = (req) => {
    const op = req.path.slice(P.length);
    const code = req.query.get('product_code');
    if (op === '/gethealth') return { json: { status: 'NORMAL' } };
    if (op === '/getmarkets') return { json: [{ product_code: 'BTC_JPY', market_type: 'Spot' }, { product_code: 'FX_BTC_JPY', market_type: 'FX' }, { product_code: 'BTCJPY02JAN2027', alias: 'BTCJPY_MAT1WK', market_type: 'Futures' }] };
    if (code && code !== 'BTC_JPY') return { status: 400, json: { status: -100, error_message: 'Invalid product', data: null } };
    if (op === '/getticker') return { json: { product_code: 'BTC_JPY', state: 'RUNNING', timestamp: '2026-12-27T10:05:00.12', tick_id: 551234, best_bid: 15000200, best_ask: 15000400, best_bid_size: 0.1, best_ask_size: 0.2, total_bid_depth: 900.5, total_ask_depth: 1100.2, market_bid_size: 0, market_ask_size: 0, ltp: 15000300, volume: 4200.1, volume_by_product: 2100.3 } };
    if (op === '/getboardstate') return { json: { health: 'NORMAL', state: 'RUNNING' } };
    if (op === '/getexecutions') {
      const count = Number(req.query.get('count') || 100);
      const before = req.query.has('before') ? Number(req.query.get('before')) : Infinity;
      const after = req.query.has('after') ? Number(req.query.get('after')) : -Infinity;
      // Newest first, at most count (here 500, so 503 executions take two pages).
      const page = execs.filter((e) => e.id < before && e.id > after).sort((a, b) => b.id - a.id).slice(0, Math.min(count, 500));
      return { json: page };
    }
    return { status: 404, json: { status: -1, error_message: 'Not found' } };
  };
  return { handler, advance: () => { execs.push({ id: 39288000, side: 'BUY', price: 15001000, size: 0.5, exec_date: '2026-12-27T10:10:00.0', buy_child_order_acceptance_id: 'JRF20261227-101000-333333', sell_child_order_acceptance_id: 'JRF20261227-101000-444444' }); } };
};

module.exports = { createBitflyerApi, ORIGIN };
