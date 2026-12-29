'use strict';
// Recorded XT.com public API v4 for the tests, written by hand in the shape of
// the documented API (doc.xt.com: /v4/public/symbol, currencies, ticker/24h,
// trade/recent and kline, answers as { rc, mc, ma, result }); NOT captured
// from the real service. The prices are made up.

const ORIGIN = 'https://sapi.xt.com';
const ok = (result) => ({ json: { rc: 0, mc: 'SUCCESS', ma: [], result } });

const createXtApi = () => {
  const trades = [
    { i: 7001, t: Date.UTC(2026, 11, 27, 9, 1), p: '95000.5', q: '0.002', v: '190.001', b: false },
    { i: 7000, t: Date.UTC(2026, 11, 27, 9, 0), p: '95000.0', q: '0.001', v: '95', b: true },
  ];
  const k = (d, c) => ({ t: Date.UTC(2026, 11, d), o: '94000', c: String(c), h: '95500', l: '93800', q: '850.2', v: '80000000' });
  const candles = [k(25, 93900), k(26, 94100), k(27, 95000.5)];
  const handler = (req) => {
    if (req.path === '/v4/public/symbol') return ok({ time: Date.UTC(2026, 11, 27, 9), version: 'v1', symbols: [{ id: 614, symbol: 'btc_usdt', state: 'ONLINE', tradingEnabled: true, openapiEnabled: true, baseCurrency: 'btc', baseCurrencyPrecision: 10, quoteCurrency: 'usdt', quoteCurrencyPrecision: 8, pricePrecision: 2, quantityPrecision: 6, displayLevel: 'FULL', orderTypes: ['LIMIT', 'MARKET'], filters: [{ filter: 'PRICE', min: '0.01', max: null, tickSize: '0.01' }] }] });
    if (req.path === '/v4/public/currencies') return ok([{ id: 2, currency: 'btc', fullName: 'Bitcoin', logo: 'https://example.invalid/btc.png', cmcLink: 'https://coinmarketcap.com/currencies/bitcoin/', weight: 99, maxPrecision: 8, depositStatus: 1, withdrawStatus: 1, convertEnabled: 1, transferEnabled: 1 }, { id: 11, currency: 'usdt', fullName: 'Tether USD', logo: '', cmcLink: '', weight: 98, maxPrecision: 6, depositStatus: 1, withdrawStatus: 0, convertEnabled: 1, transferEnabled: 1 }]);
    if (req.path === '/v4/public/ticker/24h') return ok([{ s: 'btc_usdt', t: Date.UTC(2026, 11, 27, 9, 2), cv: '1000.5', cr: '0.0106', o: '94000', l: '93800', h: '95500', c: '95000.5', q: '850.2', v: '80000000' }]);
    const sym = req.query.get('symbol');
    if (sym && !['btc_usdt', 'eth_usdt'].includes(sym)) return { json: { rc: 1, mc: 'SYMBOL_001', ma: [], result: null } };
    if (req.path === '/v4/public/trade/recent') return ok(sym === 'btc_usdt' ? trades : []);
    if (req.path === '/v4/public/kline') {
      const from = Number(req.query.get('startTime') || 0);
      return ok(sym === 'btc_usdt' ? candles.filter((c) => c.t >= from).reverse() : []);
    }
    return { status: 404, json: { rc: 1, mc: 'NOT_FOUND', ma: [], result: null } };
  };
  return { handler, advance: () => { trades.unshift({ i: 7002, t: Date.UTC(2026, 11, 27, 9, 5), p: '95010', q: '0.001', v: '95.01', b: false }); candles.push(k(28, 95020)); } };
};

module.exports = { createXtApi, ORIGIN };
