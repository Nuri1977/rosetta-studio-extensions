'use strict';
// Recorded Buda.com public API v2 for the tests, written by hand in the shape
// of the documented API (api.buda.com: /markets, /tickers and
// /markets/{id}/trades, trades newest first as lists in trades.entries and
// paged back with timestamp = last_timestamp); NOT captured from the real
// service. The prices are made up.

const ORIGIN = 'https://www.buda.com';
const P = '/api/v2';

const createBudaApi = () => {
  const trades = { 'BTC-CLP': [], 'ETH-CLP': [] };
  let id = 9000;
  const add = (m, ts, price) => { id += 1; trades[m].push([String(ts), '0.001', String(price), id % 2 ? 'buy' : 'sell', id]); };
  for (let i = 0; i < 130; i += 1) add('BTC-CLP', Date.UTC(2026, 11, 26, 12, i), 90000000 + i);
  add('ETH-CLP', Date.UTC(2026, 11, 26, 13), 3200000);
  add('ETH-CLP', Date.UTC(2026, 10, 2, 13), 3000000);
  const handler = (req) => {
    const op = req.path.slice(P.length);
    if (op === '/markets') return { json: { markets: [{ id: 'BTC-CLP', name: 'btc-clp', base_currency: 'BTC', quote_currency: 'CLP', minimum_order_amount: ['0.00002', 'BTC'], disabled: false, illiquid: false, rpo_disabled: null, taker_fee: '0.8', maker_fee: '0.4', max_orders_per_minute: 100, maker_discount_percentage: '0.0', taker_discount_percentage: '0.0' }, { id: 'ETH-CLP', name: 'eth-clp', base_currency: 'ETH', quote_currency: 'CLP', minimum_order_amount: ['0.001', 'ETH'], disabled: false, illiquid: false, rpo_disabled: null, taker_fee: '0.8', maker_fee: '0.4', max_orders_per_minute: 100, maker_discount_percentage: '0.0', taker_discount_percentage: '0.0' }] } };
    if (op === '/tickers') return { json: { tickers: [{ market_id: 'BTC-CLP', price_variation_24h: '0.012', price_variation_7d: '-0.031', last_price: ['90000129.0', 'CLP'] }, { market_id: 'ETH-CLP', price_variation_24h: '0.004', price_variation_7d: '0.02', last_price: ['3200000.0', 'CLP'] }] } };
    const m = /^\/markets\/([A-Z0-9-]+)\/trades$/.exec(op);
    if (m) {
      if (!trades[m[1]]) return { status: 404, json: { message: 'Not found', code: 'not_found' } };
      const limit = Number(req.query.get('limit') || 50); const before = req.query.get('timestamp');
      let list = [...trades[m[1]]].sort((a, b) => Number(b[0]) - Number(a[0]));
      if (before) list = list.filter((e) => Number(e[0]) < Number(before));
      const page = list.slice(0, limit);
      return { json: { trades: { market_id: m[1], timestamp: before, last_timestamp: page.length ? page[page.length - 1][0] : null, entries: page } } };
    }
    return { status: 404, json: { message: 'Not found', code: 'not_found' } };
  };
  return { handler, advance: () => { add('BTC-CLP', Date.UTC(2026, 11, 27, 8), 90100000); } };
};

module.exports = { createBudaApi, ORIGIN };
