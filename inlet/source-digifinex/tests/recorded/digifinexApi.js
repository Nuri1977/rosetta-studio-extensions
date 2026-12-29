'use strict';
// Recorded DigiFinex public API for the tests, written by hand in the shape of
// the documented API (docs.digifinex.com: /v3/markets, /v3/spot/symbols,
// /v3/ticker and /v3/trades, the latest trades, times in seconds); NOT
// captured from the real service. The prices are made up.

const ORIGIN = 'https://openapi.digifinex.com';
const T0 = Date.UTC(2026, 11, 20, 10) / 1000;

const createDigifinexApi = () => {
  let n = 0;
  const trades = { btc_usdt: [], eth_usdt: [] };
  const add = (s, date, price) => { n += 1; trades[s].unshift({ date, id: 9000 + n, amount: 0.01, type: n % 2 ? 'buy' : 'sell', price }); };
  for (let i = 0; i < 4; i += 1) add('btc_usdt', T0 + i * 60, 95000 + i);
  add('eth_usdt', T0 + 3600, 3400);
  const ok = (data) => ({ json: { code: 0, date: T0 + 7200, ...data } });
  const handler = (req) => {
    if (req.path === '/v3/markets') return ok({ data: [{ volume_precision: 4, price_precision: 2, market: 'btc_usdt', min_amount: 2, min_volume: 0.0001 }, { volume_precision: 3, price_precision: 2, market: 'eth_usdt', min_amount: 2, min_volume: 0.001 }] });
    if (req.path === '/v3/spot/symbols') return ok({ symbol_list: [{ order_types: ['LIMIT', 'MARKET'], quote_asset: 'USDT', minimum_value: 2, amount_precision: 4, status: 'TRADING', minimum_amount: 0.0001, symbol: 'BTC_USDT', is_allow: 1, zone: 'MAIN', base_asset: 'BTC', price_precision: 2 }] });
    if (req.path === '/v3/ticker') return ok({ ticker: [{ vol: 2150000.5, change: 0.5, base_vol: 22.6, sell: 95010, last: 95003, symbol: 'btc_usdt', low: 94000, buy: 95001, high: 96000 }, { vol: 800000, change: -1.2, base_vol: 235, sell: 3401, last: 3400, symbol: 'eth_usdt', low: 3350, buy: 3399, high: 3460 }] });
    if (req.path === '/v3/trades') {
      const s = req.query.get('symbol');
      if (!trades[s]) return { json: { code: 20012, msg: 'symbol error' } };
      return ok({ data: trades[s].slice(0, Number(req.query.get('limit') || 100)) });
    }
    return { status: 404, json: { code: 404, msg: 'Not found' } };
  };
  return { handler, advance: () => { add('btc_usdt', T0 + 86400, 95500); } };
};

module.exports = { createDigifinexApi, ORIGIN };
