'use strict';
// Recorded Delta Exchange public API v2 for the tests, written by hand in the
// shape of the documented API (docs.delta.exchange: /v2/products paged with
// meta.after, /v2/assets, /v2/tickers, /v2/trades/{symbol} and
// /v2/history/candles, answers as { success, result }, ticker and trade times
// in microseconds, candle times in seconds); NOT captured from the real
// service. The prices are made up.

const ORIGIN = 'https://api.delta.exchange';
const us = (h, m) => Date.UTC(2026, 11, 27, h, m) * 1000;
const sec = (d) => Date.UTC(2026, 11, d) / 1000;
const ok = (result, meta) => ({ json: { success: true, result, ...(meta ? { meta } : {}) } });
const product = (id, symbol, type, extra = {}) => ({ id, symbol, description: `${symbol} contract`, contract_type: type, state: 'live', trading_status: 'operational', notional_type: 'vanilla', is_quanto: false, tick_size: '0.5', contract_value: '0.001', strike_price: null, initial_margin: '0.5', maintenance_margin: '0.25', launch_time: '2020-03-01T00:00:00Z', settlement_time: null, underlying_asset: { symbol: 'BTC' }, quoting_asset: { symbol: 'USD' }, settling_asset: { symbol: 'USD' }, ...extra });

const createDeltaExchangeApi = () => {
  const trades = { BTCUSD: [{ side: 'buy', size: 10, price: '95000.5', timestamp: us(9, 1) }, { side: 'sell', size: 3, price: '95000', timestamp: us(9, 0) }], ETHUSD: [{ side: 'sell', size: 100, price: '3400', timestamp: us(8, 59) }] };
  const candle = (d, o) => ({ time: sec(d), open: o, high: o + 300, low: o - 200, close: o + 100, volume: 12000 });
  const candles = { BTCUSD: [candle(26, 94000), candle(27, 94100)], ETHUSD: [candle(27, 3400)] };
  const handler = (req) => {
    if (req.path === '/v2/products') {
      if (!req.query.get('after')) return ok([product(27, 'BTCUSD', 'perpetual_futures'), product(3136, 'ETHUSD', 'perpetual_futures', { underlying_asset: { symbol: 'ETH' } })], { after: 'g3QAAAACZAACaWRhAmQABHNvcnR0', before: null });
      if (req.query.get('after') === 'g3QAAAACZAACaWRhAmQABHNvcnR0') return ok([product(90001, 'C-BTC-95000-271226', 'call_options', { strike_price: '95000', settlement_time: '2026-12-27T12:00:00Z', notional_type: 'inverse' })], { after: null, before: 'x' });
      return { status: 400, json: { success: false, error: { code: 'invalid_cursor' } } };
    }
    if (req.path === '/v2/assets') return ok([{ id: 1, symbol: 'BTC', name: 'Bitcoin', precision: 8, deposit_status: 'enabled', withdrawal_status: 'enabled' }, { id: 14, symbol: 'USD', name: 'US Dollar', precision: 8, deposit_status: 'enabled', withdrawal_status: 'disabled' }]);
    if (req.path === '/v2/tickers') return ok([{ symbol: 'BTCUSD', product_id: 27, contract_type: 'perpetual_futures', open: 94100, high: 95500, low: 93800, close: 95020, mark_price: '95015.2', spot_price: '95010.1', volume: 3000000, turnover_usd: 285000000.5, oi: '1200.5', funding_rate: '0.0001', timestamp: us(9, 2) }]);
    let m;
    if ((m = req.path.match(/^\/v2\/trades\/(.+)$/))) return trades[m[1]] ? ok({ trades: trades[m[1]] }) : { status: 400, json: { success: false, error: { code: 'invalid_contract' } } };
    if (req.path === '/v2/history/candles') {
      const list = candles[req.query.get('symbol')];
      if (!list || req.query.get('resolution') !== '1d') return { status: 400, json: { success: false, error: { code: 'invalid_contract' } } };
      const start = Number(req.query.get('start'));
      return ok(list.filter((c) => c.time >= start));
    }
    return { status: 404, json: { success: false, error: { code: 'not_found' } } };
  };
  return { handler, advance: () => { trades.BTCUSD.unshift({ side: 'buy', size: 7, price: '95100', timestamp: us(9, 5) }); candles.BTCUSD[1] = { ...candles.BTCUSD[1], close: 94600 }; } };
};

module.exports = { createDeltaExchangeApi, ORIGIN };
