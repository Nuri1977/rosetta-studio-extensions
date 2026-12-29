'use strict';
// Recorded NovaDAX public API for the tests, written by hand in the shape of
// the documented API (doc.novadax.com: /v1/common/symbols, /v1/market/tickers,
// /v1/market/trades (the latest trades, times in milliseconds) and
// /v1/market/kline/history (from and to in seconds)); NOT captured from the real
// service. The prices are made up.

const ORIGIN = 'https://api.novadax.com';
const T0 = Date.UTC(2026, 11, 20, 10);
const ok = (data) => ({ json: { code: 'A10000', data, message: 'Success' } });

const createNovadaxApi = () => {
  const trades = { BTC_BRL: [], ETH_BRL: [] };
  const add = (s, ts, price, side) => { trades[s].unshift({ price: String(price), amount: '0.01', side, timestamp: ts }); };
  for (let i = 0; i < 3; i += 1) add('BTC_BRL', T0 + i * 60000, 520000 + i, i % 2 ? 'SELL' : 'BUY');
  add('ETH_BRL', T0 + 3600000, 19000, 'BUY');
  const candles = { BTC_BRL: [], ETH_BRL: [] };
  const candle = (s, d) => ({ amount: 8.25, closePrice: 520000 + d, count: 4200, highPrice: 525000, lowPrice: 515000, openPrice: 518000, score: Date.UTC(2026, 11, d) / 1000, symbol: s, vol: 4290000 });
  for (let d = 10; d <= 27; d += 1) candles.BTC_BRL.push(candle('BTC_BRL', d));
  candles.ETH_BRL.push(candle('ETH_BRL', 27));
  const handler = (req) => {
    if (req.path === '/v1/common/symbols') return ok([{ symbol: 'BTC_BRL', baseCurrency: 'BTC', quoteCurrency: 'BRL', amountPrecision: 4, pricePrecision: 2, valuePrecision: 4, minOrderAmount: '0.001', minOrderValue: '5' }, { symbol: 'ETH_BRL', baseCurrency: 'ETH', quoteCurrency: 'BRL', amountPrecision: 4, pricePrecision: 2, valuePrecision: 4, minOrderAmount: '0.01', minOrderValue: '5' }]);
    if (req.path === '/v1/market/tickers') return ok([{ ask: '520010', baseVolume24h: '16.2', bid: '520001', high24h: '525000', lastPrice: '520002', low24h: '515000', open24h: '518000', quoteVolume24h: '8424000', symbol: 'BTC_BRL', timestamp: T0 + 7200000 }]);
    if (req.path === '/v1/market/trades') { const t = trades[req.query.get('symbol')]; return t ? ok(t.slice(0, Number(req.query.get('limit') || 100))) : { json: { code: 'A99999', data: null, message: 'Symbol not found' } }; }
    if (req.path === '/v1/market/kline/history') {
      const c = candles[req.query.get('symbol')]; const from = Number(req.query.get('from')); const to = Number(req.query.get('to'));
      if (!c) return { json: { code: 'A99999', data: null, message: 'Symbol not found' } };
      if (req.query.get('unit') !== 'ONE_DAY' || !from || !to) return { json: { code: 'A10003', data: null, message: 'Parameter error' } };
      return ok(c.filter((k) => k.score >= from && k.score <= to));
    }
    return { status: 404, json: { code: 'A99999', message: 'Not found' } };
  };
  return { handler, advance: () => { add('BTC_BRL', T0 + 86400000, 521000, 'SELL'); candles.BTC_BRL.push(candle('BTC_BRL', 28)); } };
};

module.exports = { createNovadaxApi, ORIGIN };
