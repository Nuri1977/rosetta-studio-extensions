'use strict';
// Recorded BigONE public API for the tests, written by hand in the shape of the
// documented API (open.big.one: /asset_pairs, /asset_pairs/tickers,
// /asset_pairs/:name/trades (the latest trades) and /asset_pairs/:name/candles);
// NOT captured from the real service. The prices are made up.

const ORIGIN = 'https://big.one';
const asset = (symbol, name) => ({ id: `${symbol}-id`, symbol, name });
const day = (d) => new Date(Date.UTC(2026, 11, d)).toISOString().replace('.000', '');

const createBigoneApi = () => {
  let n = 0;
  const trades = { 'BTC-USDT': [], 'ETH-USDT': [] };
  const add = (p, at, price) => { n += 1; trades[p].unshift({ id: n, price: String(price), amount: '0.02', taker_side: n % 2 ? 'BID' : 'ASK', created_at: at }); };
  for (let i = 0; i < 3; i += 1) add('BTC-USDT', `2026-12-20T10:0${i}:00Z`, 95000 + i);
  add('ETH-USDT', '2026-12-20T11:00:00Z', 3400);
  const candles = { 'BTC-USDT': [], 'ETH-USDT': [] };
  for (let d = 20; d <= 27; d += 1) candles['BTC-USDT'].unshift({ close: String(95000 + d), high: '96000', low: '94000', open: '94500', volume: '120.5', time: day(d) });
  candles['ETH-USDT'].push({ close: '3400', high: '3450', low: '3350', open: '3380', volume: '900', time: day(27) });
  const handler = (req) => {
    if (req.path === '/api/v3/asset_pairs') return { json: { code: 0, data: [{ id: 'p1', quote_scale: 2, quote_asset: asset('USDT', 'TetherUS'), name: 'BTC-USDT', base_asset: asset('BTC', 'Bitcoin'), base_scale: 6, min_quote_value: '1', max_quote_value: '1000000' }, { id: 'p2', quote_scale: 2, quote_asset: asset('USDT', 'TetherUS'), name: 'ETH-USDT', base_asset: asset('ETH', 'Ethereum'), base_scale: 4, min_quote_value: '1', max_quote_value: '500000' }] } };
    if (req.path === '/api/v3/asset_pairs/tickers') return { json: { code: 0, data: [{ asset_pair_name: 'BTC-USDT', bid: { price: '95001', order_count: 3, quantity: '0.5' }, ask: { price: '95010', order_count: 2, quantity: '0.4' }, open: '94500', high: '96000', low: '94000', close: '95002', volume: '120.5', daily_change: '502' }] } };
    let m = req.path.match(/^\/api\/v3\/asset_pairs\/([A-Z0-9-]+)\/trades$/);
    if (m) return trades[m[1]] ? { json: { code: 0, data: trades[m[1]].slice(0, 50) } } : { status: 404, json: { code: 10001, message: 'asset pair not found' } };
    m = req.path.match(/^\/api\/v3\/asset_pairs\/([A-Z0-9-]+)\/candles$/);
    if (m) return candles[m[1]] ? { json: { code: 0, data: candles[m[1]].slice(0, Number(req.query.get('limit') || 100)) } } : { status: 404, json: { code: 10001, message: 'asset pair not found' } };
    return { status: 404, json: { code: 404, message: 'Not found' } };
  };
  return { handler, advance: () => { add('BTC-USDT', '2026-12-21T08:00:00Z', 95500); candles['BTC-USDT'].unshift({ close: '95600', high: '96100', low: '95000', open: '95100', volume: '80', time: day(28) }); } };
};

module.exports = { createBigoneApi, ORIGIN };
