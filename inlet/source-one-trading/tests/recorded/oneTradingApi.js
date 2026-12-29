'use strict';
// Recorded One Trading public REST API for the tests, written by hand in the
// shape of the documented API (docs.onetrading.com: /fast/v1/currencies,
// instruments, market-ticker and candlesticks/{instrument} with unit, period,
// from and to; numbers as text, times as ISO text, a candle's time being the
// end of its period); NOT captured from the real service. The prices are
// made up.

const ORIGIN = 'https://api.onetrading.com';
const end = (d) => new Date(Date.UTC(2026, 11, d, 23, 59, 59, 999)).toISOString();

const createOneTradingApi = () => {
  const candle = (ic, d, o) => ({ last_sequence: 1000 + d, instrument_code: ic, granularity: { unit: 'DAYS', period: 1 }, high: String(o + 300), low: String(o - 200), open: String(o), close: String(o + 100), total_amount: '120.5', volume: '10000000.5', time: end(d) });
  const candles = { BTC_EUR: [candle('BTC_EUR', 26, 90000), candle('BTC_EUR', 27, 90100)], ETH_EUR: [candle('ETH_EUR', 27, 3200)] };
  const handler = (req) => {
    if (req.path === '/fast/v1/currencies') return { json: [{ code: 'BTC', precision: 8 }, { code: 'ETH', precision: 8 }, { code: 'EUR', precision: 2 }] };
    if (req.path === '/fast/v1/instruments') return { json: [{ base: { code: 'BTC', precision: 8 }, quote: { code: 'EUR', precision: 2 }, amount_precision: 5, market_precision: 2, min_size: '10.0', state: 'ACTIVE' }, { base: { code: 'ETH', precision: 8 }, quote: { code: 'EUR', precision: 2 }, amount_precision: 4, market_precision: 2, min_size: '10.0', state: 'SUSPENDED' }] };
    if (req.path === '/fast/v1/market-ticker') return { json: [{ instrument_code: 'BTC_EUR', sequence: 99123, state: 'ACTIVE', is_frozen: 0, quote_volume: '25000000.5', base_volume: '280.1', last_price: '90200.5', best_bid: '90200', best_ask: '90201', price_change: '150.5', price_change_percentage: '0.17', high: '90600', low: '89800' }] };
    const m = req.path.match(/^\/fast\/v1\/candlesticks\/(.+)$/);
    if (m) {
      if (!candles[m[1]]) return { status: 400, json: { error: 'INVALID_INSTRUMENT_CODE' } };
      if (req.query.get('unit') !== 'DAYS' || !req.query.get('from') || !req.query.get('to')) return { status: 400, json: { error: 'INVALID_TIME_RANGE' } };
      return { json: candles[m[1]].filter((c) => c.time >= req.query.get('from')) };
    }
    return { status: 404, json: { error: 'NOT_FOUND' } };
  };
  return { handler, advance: () => { candles.BTC_EUR[1] = { ...candles.BTC_EUR[1], close: '90500' }; } };
};

module.exports = { createOneTradingApi, ORIGIN };
