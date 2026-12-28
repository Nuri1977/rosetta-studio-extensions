'use strict';
// Recorded WOO X public API v1 for the tests, written by hand in the shape of
// the documented API (docs.woox.io: /v1/public/info, token, futures and
// market_trades, answers as { success, rows }, times as unix seconds in text
// except next_funding_time in milliseconds); NOT captured from the real
// service. The prices are made up.

const ORIGIN = 'https://api.woox.io';
const s = (h, m, ms = 0) => (Date.UTC(2026, 11, 27, h, m) / 1000 + ms / 1000).toFixed(3);
const ok = (rows) => ({ json: { success: true, rows } });

const createWooXApi = () => {
  const trades = { SPOT_BTC_USDT: [{ symbol: 'SPOT_BTC_USDT', side: 'BUY', source: 0, executed_price: 95000.5, executed_quantity: 0.01, executed_timestamp: s(9, 1, 250) }, { symbol: 'SPOT_BTC_USDT', side: 'SELL', source: 1, executed_price: 95000, executed_quantity: 0.02, executed_timestamp: s(9, 0) }], PERP_BTC_USDT: [{ symbol: 'PERP_BTC_USDT', side: 'SELL', source: 0, executed_price: 95020, executed_quantity: 0.5, executed_timestamp: s(8, 59) }] };
  const handler = (req) => {
    if (req.path === '/v1/public/info') return ok([{ symbol: 'SPOT_BTC_USDT', quote_min: 0, quote_max: 100000, quote_tick: 0.1, base_min: 0.0001, base_max: 20, base_tick: 0.0001, min_notional: 10, price_range: 0.1, price_scope: 0.6, created_time: '1575441595.650', updated_time: '1640000000.000', is_stable: 0, precisions: [1, 10, 100] }, { symbol: 'PERP_BTC_USDT', quote_min: 0, quote_max: 100000, quote_tick: 0.1, base_min: 0.0001, base_max: 50, base_tick: 0.0001, min_notional: 10, price_range: 0.03, price_scope: 0.4, created_time: '1600000000.000', updated_time: '1640000000.000', is_stable: 0, precisions: [1, 10] }]);
    if (req.path === '/v1/public/token') return ok([{ token: 'BTC', fullname: 'Bitcoin', network: 'BTC', decimals: 8, delisted: false, balance_token: 'BTC', created_time: '1575441595.000', updated_time: '1640000000.000', can_collateral: true, can_short: true }, { token: 'USDT', fullname: 'Tether', network: 'TRON', decimals: 6, delisted: false, balance_token: 'USDT', created_time: '1575441595.000', updated_time: '1640000000.000', can_collateral: true, can_short: false }, { token: 'USDT', fullname: 'Tether', network: 'ETH', decimals: 6, delisted: false, balance_token: 'USDT', created_time: '1575441595.000', updated_time: '1640000000.000', can_collateral: true, can_short: false }]);
    if (req.path === '/v1/public/futures') return { json: { success: true, rows: [{ symbol: 'PERP_BTC_USDT', index_price: 95010, mark_price: 95015, est_funding_rate: 0.0001, last_funding_rate: 0.00008, next_funding_time: Date.UTC(2026, 11, 27, 16), open_interest: 1200.5, '24h_open': 94000, '24h_close': 95020, '24h_high': 95500, '24h_low': 93800, '24h_volume': 8000, '24h_amount': 760000000 }], timestamp: Date.UTC(2026, 11, 27, 9, 2) } };
    if (req.path === '/v1/public/market_trades') {
      const sym = req.query.get('symbol');
      if (!trades[sym]) return { status: 400, json: { success: false, code: -1004, message: 'symbol is not valid' } };
      return ok(trades[sym].slice(0, Number(req.query.get('limit') || 10)));
    }
    return { status: 404, json: { success: false, code: -1000, message: 'Not found' } };
  };
  return { handler, advance: () => { trades.SPOT_BTC_USDT.unshift({ symbol: 'SPOT_BTC_USDT', side: 'BUY', source: 0, executed_price: 95010, executed_quantity: 0.01, executed_timestamp: s(9, 5) }); } };
};

module.exports = { createWooXApi, ORIGIN };
