'use strict';
// Recorded EXMO public API for the tests, written by hand in the shape of the
// documented API (documenter.getpostman.com/view/10287440/SzYXWKPi, API v1.1: currency,
// currency/list/extended, pair_settings, ticker, trades?pair=, candles_history); NOT
// captured from the real service. The prices are made up.

const ORIGIN = 'https://api.exmo.com';
const day = (d) => Date.UTC(2026, 11, d);

const createExmoApi = () => {
  const trades = { BTC_USD: [{ trade_id: 501, type: 'buy', price: '95000', quantity: '0.01', amount: '950', date: 1798336000 }], ETH_USD: [{ trade_id: 601, type: 'sell', price: '3400', quantity: '1', amount: '3400', date: 1798336100 }] };
  const candles = [{ t: day(20), o: 94000, c: 95000, h: 95500, l: 93800, v: 12.5 }, { t: day(21), o: 95000, c: 95200, h: 96000, l: 94900, v: 10.1 }];
  const handler = (req) => {
    if (req.path === '/v1.1/currency') return { json: ['USD', 'EUR', 'BTC', 'ETH'] };
    if (req.path === '/v1.1/currency/list/extended') return { json: [{ name: 'USD', description: 'US Dollar' }, { name: 'EUR', description: 'Euro' }, { name: 'BTC', description: 'Bitcoin' }, { name: 'ETH', description: 'Ethereum' }] };
    if (req.path === '/v1.1/pair_settings') return { json: { BTC_USD: { min_quantity: '0.0001', max_quantity: '1000', min_price: '1', max_price: '1000000', max_amount: '500000', min_amount: '1', price_precision: 2, commission_taker_percent: '0.4', commission_maker_percent: '0.4' } } };
    if (req.path === '/v1.1/ticker') return { json: { BTC_USD: { buy_price: '94990', sell_price: '95010', last_trade: '95000', high: '96000', low: '94000', avg: '95000', vol: '10.1', vol_curr: '959500', updated: 1798336200 }, ETH_USD: { buy_price: '3399', sell_price: '3401', last_trade: '3400', high: '3500', low: '3300', avg: '3400', vol: '200', vol_curr: '680000', updated: 1798336200 } } };
    if (req.path === '/v1.1/trades') {
      const out = {}; for (const p of (req.query.get('pair') || '').split(',')) { if (!trades[p]) return { json: { result: false, error: `Error 40005: Pair ${p} not found` } }; out[p] = [...trades[p]].reverse(); }
      return { json: out };
    }
    if (req.path === '/v1.1/candles_history') {
      const from = Number(req.query.get('from')) * 1000; const to = Number(req.query.get('to')) * 1000;
      if (req.query.get('resolution') !== 'D' || !from || !to) return { status: 400, json: { s: 'error', errmsg: 'wrong parameters' } };
      return { json: { candles: candles.filter((c) => c.t >= from && c.t <= to) } };
    }
    return { status: 404, json: { error: 'Not found' } };
  };
  return { handler, advance: () => { trades.BTC_USD.push({ trade_id: 502, type: 'sell', price: '95100', quantity: '0.02', amount: '1902', date: 1798422400 }); candles.push({ t: day(22), o: 95200, c: 95600, h: 96100, l: 95000, v: 8.8 }); } };
};

module.exports = { createExmoApi, ORIGIN };
