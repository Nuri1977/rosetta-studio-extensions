'use strict';
// Recorded ProBit Global public API for the tests, written by hand in the
// shape of the documented API (docs-en.probit.com: /market, /currency,
// /ticker?market_ids=, /trade?market_id=&start_time=&end_time=, /candle);
// NOT captured from the real service. The prices are made up.

const ORIGIN = 'https://api.probit.com';
const T = Date.UTC(2026, 11, 27, 12);
const iso = (ms) => new Date(ms).toISOString();
const D = (d) => Date.UTC(2026, 11, d);

const createProbitApi = () => {
  const trades = { 'BTC-USDT': [{ id: 'BTC-USDT:1', price: '95000', quantity: '0.01', time: iso(T), side: 'buy', tick_direction: 'up' }, { id: 'BTC-USDT:2', price: '95001', quantity: '0.02', time: iso(T + 1000), side: 'sell', tick_direction: 'zeroup' }], 'ETH-USDT': [{ id: 'ETH-USDT:1', price: '3400', quantity: '1', time: iso(T + 500), side: 'buy', tick_direction: 'down' }] };
  const days = [[20, '94000', '95000'], [21, '95000', '95200']];
  const bad = { status: 400, json: { errorCode: 'INVALID_ARGUMENT', message: 'market_id is not valid', details: {} } };
  const handler = (req) => {
    const p = req.path.replace(/^\/api\/exchange\/v1/, '');
    if (p === '/market') return { json: { data: [{ id: 'BTC-USDT', base_currency_id: 'BTC', quote_currency_id: 'USDT', min_price: '0.1', max_price: '9999999', price_increment: '0.1', min_quantity: '0.00001', max_quantity: '100', quantity_precision: 5, min_cost: '1', max_cost: '1000000', cost_precision: 8, taker_fee_rate: '0.2', maker_fee_rate: '0.2', show_in_ui: true, closed: false }] } };
    if (p === '/currency') return { json: { data: [{ id: 'BTC', display_name: { 'ko-kr': '비트코인', 'en-us': 'Bitcoin' }, platform: 'BTC', precision: 8, display_precision: 8, min_confirmation_count: 2, min_withdrawal_amount: '0.001', withdrawal_fee: [{ currency_id: 'BTC', amount: '0.0005', priority: 1 }], deposit_suspended: false, withdrawal_suspended: false, show_in_ui: true }] } };
    if (p === '/ticker') { const ids = (req.query.get('market_ids') || '').split(','); if (ids.some((i) => !trades[i])) return bad; return { json: { data: ids.map((i) => ({ last: '95001', low: '93800', high: '96000', change: '1001', base_volume: '1000.5', quote_volume: '95000000', market_id: i, time: iso(T + 2000) })) } }; }
    const a = Date.parse(req.query.get('start_time')); const b = Date.parse(req.query.get('end_time'));
    if (p === '/trade') { const list = trades[req.query.get('market_id')]; if (!list || !a || !b) return bad; return { json: { data: list.filter((t) => Date.parse(t.time) >= a && Date.parse(t.time) <= b).reverse() } }; }
    if (p === '/candle') {
      const id = req.query.get('market_ids'); if (!trades[id] || req.query.get('interval') !== '1D' || !a || !b) return bad;
      return { json: { data: days.filter(([d]) => D(d) >= a && D(d) <= b).map(([d, o, c]) => ({ market_id: id, open: o, close: c, low: '93800', high: '96000', base_volume: '10.1', quote_volume: '960000', start_time: iso(D(d)), end_time: iso(D(d + 1)) })) } };
    }
    return { status: 404, json: { errorCode: 'NOT_FOUND', message: 'Not found' } };
  };
  return { handler, advance: () => { trades['BTC-USDT'].push({ id: 'BTC-USDT:3', price: '95500', quantity: '0.03', time: iso(T + 86400000), side: 'buy', tick_direction: 'up' }); days.push([22, '95200', '95600']); } };
};

module.exports = { createProbitApi, ORIGIN };
