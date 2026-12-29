'use strict';
// Recorded Foxbit public API for the tests, written by hand in the shape of
// the documented API (docs.foxbit.com.br: /rest/v3/currencies, /rest/v3/markets,
// /rest/v3/markets/ticker/24hr and /rest/v3/markets/:symbol/trades/history,
// from start_time to end_time in pages); NOT captured from the real service.
// The prices are made up.

const ORIGIN = 'https://api.foxbit.com.br';
const T0 = Date.UTC(2026, 11, 20, 10);
const iso = (ms) => new Date(ms).toISOString();
const asset = (symbol, name) => ({ symbol, name, type: symbol === 'brl' ? 'FIAT' : 'CRYPTO', precision: symbol === 'brl' ? 2 : 8 });

const createFoxbitApi = () => {
  let n = 0;
  const trades = { btcbrl: [], ethbrl: [] };
  const add = (m, ms, price) => { n += 1; trades[m].unshift({ id: 70000 + n, price: String(price), volume: '0.01', taker_side: n % 2 ? 'BUY' : 'SELL', created_at: iso(ms) }); };
  for (let i = 0; i < 210; i += 1) add('btcbrl', T0 + i * 60000, 520000 + i);
  add('ethbrl', T0 + 3600000, 19000); add('ethbrl', Date.UTC(2026, 10, 1), 17000);
  const handler = (req) => {
    if (req.path === '/rest/v3/currencies') return { json: { data: [{ ...asset('btc', 'Bitcoin'), category: { code: 'cripto', name: 'Cripto' }, deposit_info: { min_to_confirm: '1', min_amount: '0.0001' }, withdraw_info: { enabled: true, min_amount: '0.0002', fee: '0.0001' }, has_destination_tag: false }, { ...asset('brl', 'Real'), category: { code: 'fiat', name: 'Fiat' }, deposit_info: { min_to_confirm: '0', min_amount: '10' }, withdraw_info: { enabled: true, min_amount: '10', fee: '3.5' }, has_destination_tag: false }] } };
    if (req.path === '/rest/v3/markets') return { json: { data: [{ symbol: 'btcbrl', quantity_min: '0.00000100', quantity_increment: '0.00000001', quantity_precision: 8, price_min: '1', price_increment: '0.01', price_precision: 2, default_fees: { maker: '0.0025', taker: '0.005' }, base: asset('btc', 'Bitcoin'), quote: asset('brl', 'Real') }, { symbol: 'ethbrl', quantity_min: '0.0001', quantity_increment: '0.00000001', quantity_precision: 8, price_min: '1', price_increment: '0.01', price_precision: 2, default_fees: { maker: '0.0025', taker: '0.005' }, base: asset('eth', 'Ethereum'), quote: asset('brl', 'Real') }] } };
    if (req.path === '/rest/v3/markets/ticker/24hr') return { json: { data: [{ market_symbol: 'btcbrl', last_trade: { price: '520209', volume: '0.01', date: iso(T0 + 209 * 60000) }, rolling_24h: { price_change: '1209', price_change_percent: '0.23', volume: '35.2', trades_count: '4120', open: '519000', high: '525000', low: '515000' }, best: { ask: { price: '520300', volume: '0.2' }, bid: { price: '520200', volume: '0.1' } } }] } };
    const m = req.path.match(/^\/rest\/v3\/markets\/([a-z0-9]+)\/trades\/history$/);
    if (m) {
      if (!trades[m[1]]) return { status: 404, json: { error: { message: 'Market not found', code: 404 } } };
      const from = req.query.get('start_time'); const to = req.query.get('end_time');
      const size = Number(req.query.get('page_size') || 100); const page = Number(req.query.get('page') || 1);
      const list = trades[m[1]].filter((t) => (!from || t.created_at >= from) && (!to || t.created_at <= to));
      return { json: { data: list.slice((page - 1) * size, page * size) } };
    }
    return { status: 404, json: { error: { message: 'Not found', code: 404 } } };
  };
  return { handler, advance: () => { add('btcbrl', T0 + 86400000, 521000); } };
};

module.exports = { createFoxbitApi, ORIGIN };
