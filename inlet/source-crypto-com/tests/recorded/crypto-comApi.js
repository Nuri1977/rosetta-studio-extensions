'use strict';
// Recorded Crypto.com Exchange answers for the tests, written by hand in the
// shape of the Exchange API v1 documentation (exchange-docs.crypto.com);
// NOT captured from the real service. Every price in it is made up.
//
// public/get-instruments lists every instrument; public/get-tickers takes an
// instrument_name; public/get-candlestick takes instrument_name, timeframe,
// count (at most 300), start_ts and end_ts in milliseconds. Answers are
// { id, method, code: 0, result: { data } }; an unknown instrument is a 400
// with a code and a message.

const ORIGIN = 'https://api.crypto.com';
const D = 86400000;

const createCryptoComApi = (todayMs) => {
  const PRICES = { BTC_USD: 95000, ETH_USD: 3400 };
  let last = todayMs;
  const ok = (method, data) => ({ json: { id: -1, method, code: 0, result: { data } } });
  const bad = { status: 400, json: { id: -1, method: 'public/get-tickers', code: 40004, message: 'Invalid instrument_name' } };
  const handler = (req) => {
    if (req.path === '/exchange/v1/public/get-instruments') return ok('public/get-instruments', [
      { symbol: 'BTC_USD', inst_type: 'CCY_PAIR', display_name: 'BTC/USD', base_ccy: 'BTC', quote_ccy: 'USD', quote_decimals: 2, quantity_decimals: 5, price_tick_size: '0.01', qty_tick_size: '0.00001', max_leverage: '50', tradable: true, expiry_timestamp_ms: 0, beta_product: false, margin_buy_enabled: true },
      { symbol: 'ETH_USD', inst_type: 'CCY_PAIR', display_name: 'ETH/USD', base_ccy: 'ETH', quote_ccy: 'USD', quote_decimals: 2, quantity_decimals: 4, price_tick_size: '0.01', qty_tick_size: '0.0001', max_leverage: '50', tradable: true, expiry_timestamp_ms: 0, beta_product: false },
      { symbol: 'BTCUSD-PERP', inst_type: 'PERPETUAL_SWAP', display_name: 'BTCUSD Perpetual', base_ccy: 'BTC', quote_ccy: 'USD', quote_decimals: 1, quantity_decimals: 4, price_tick_size: '0.1', qty_tick_size: '0.0001', max_leverage: '100', tradable: true, expiry_timestamp_ms: 0, underlying_symbol: 'BTCUSD-INDEX', contract_size: '1', beta_product: false },
    ]);
    const i = req.query.get('instrument_name');
    if (!PRICES[i]) return bad;
    if (req.path === '/exchange/v1/public/get-tickers') return ok('public/get-tickers', [{ i, h: String(PRICES[i] * 1.03), l: String(PRICES[i] * 0.97), a: String(PRICES[i]), v: '1520.3', vv: '144400000.12', c: '0.0123', b: String(PRICES[i] - 1), bs: '0.5', k: String(PRICES[i] + 1), ks: '0.7', oi: '0', t: last + 3600000 }]);
    if (req.path !== '/exchange/v1/public/get-candlestick') return { status: 404, json: { code: 40001, message: 'Not found' } };
    if (req.query.get('timeframe') !== '1D') return { status: 400, json: { code: 40003, message: 'Invalid timeframe' } };
    const count = Number(req.query.get('count') || 25);
    if (count > 300) return { status: 400, json: { code: 40003, message: 'count must be at most 300' } };
    const from = Number(req.query.get('start_ts'));
    const to = Number(req.query.get('end_ts'));
    const out = [];
    for (let t = Math.ceil(from / D) * D; t < to && t <= last && out.length < count; t += D) {
      const p = PRICES[i] + (t / D) % 100;
      out.push({ o: String(p), h: String(p + 40), l: String(p - 40), c: String(p + 5), v: '310.5', t });
    }
    return { json: { id: -1, method: 'public/get-candlestick', code: 0, result: { interval: '1D', instrument_name: i, data: out } } };
  };
  const advance = () => { last += 2 * D; };
  return { handler, advance };
};

module.exports = { createCryptoComApi, ORIGIN };
