'use strict';
// Recorded Binance spot market data API for the tests, written by hand in the
// shape of its documentation (developers.binance.com/docs/binance-spot-api-docs);
// NOT captured from the real API. Every value in it is made up.
//
// Market data calls need no key. exchangeInfo, ticker/24hr and ticker/price
// take symbols as a JSON list; a refused call is HTTP 400 { code, msg } (such
// as -1121 "Invalid symbol."). klines takes symbol, interval, startTime (ms)
// and limit, and answers oldest first with lists of numbers and number text.

const ORIGIN = 'https://data-api.binance.vision';
const KNOWN = ['BTCUSDT', 'ETHUSDT'];
const DAY = 86400000;

const createBinanceApi = () => {
  let days = 3;
  let calls = 0;
  const bad = () => ({ status: 400, json: { code: -1121, msg: 'Invalid symbol.' } });
  const list = (q) => { try { return JSON.parse(q.get('symbols') || '[]'); } catch (e) { return null; } };
  const handler = (req) => {
    const q = req.query;
    calls += 1;
    if (calls === 5) return { status: 429, json: { code: -1003, msg: 'Too many requests.' } };
    if (req.path === '/api/v3/ticker/price' || req.path === '/api/v3/exchangeInfo' || req.path === '/api/v3/ticker/24hr') {
      const want = list(q);
      if (!want || !want.length || want.some((s) => !KNOWN.includes(s))) return bad();
      if (req.path === '/api/v3/ticker/price') return { json: want.map((s) => ({ symbol: s, price: s === 'BTCUSDT' ? '95000.10' : '3300.20' })) };
      if (req.path === '/api/v3/exchangeInfo') return { json: { timezone: 'UTC', serverTime: 1766916000000, rateLimits: [], symbols: want.map((s) => ({ symbol: s, status: 'TRADING', baseAsset: s.replace('USDT', ''), baseAssetPrecision: 8, quoteAsset: 'USDT', quotePrecision: 8, quoteAssetPrecision: 8, orderTypes: ['LIMIT', 'MARKET'], icebergAllowed: true, ocoAllowed: true, isSpotTradingAllowed: true, isMarginTradingAllowed: true, filters: [{ filterType: 'PRICE_FILTER', minPrice: '0.01', maxPrice: '1000000.00', tickSize: '0.01' }], permissionSets: [['SPOT', 'MARGIN']] })) } };
      return { json: want.map((s, i) => ({ symbol: s, priceChange: '120.50', priceChangePercent: '0.127', weightedAvgPrice: String(94900 - i * 91600), prevClosePrice: '94880.00', lastPrice: String(95000 - i * 91700), lastQty: '0.01', bidPrice: '94999.90', bidQty: '1.2', askPrice: '95000.10', askQty: '0.8', openPrice: '94879.60', highPrice: '95500.00', lowPrice: '94100.00', volume: '12345.678', quoteVolume: '1171234567.89', openTime: 1766829600000, closeTime: 1766916000000, firstId: 1, lastId: 900001, count: 900001 })) };
    }
    if (req.path === '/api/v3/klines') {
      const s = q.get('symbol'); const from = Number(q.get('startTime'));
      if (!KNOWN.includes(s)) return bad();
      if (q.get('interval') !== '1d' || !(from > 0)) return { status: 400, json: { code: -1100, msg: 'Illegal characters found in parameter.' } };
      const base = s === 'BTCUSDT' ? 95000 : 3300;
      const rows = Array.from({ length: days }, (_, k) => { const t = Date.UTC(2026, 11, 20 + k); const b = base + k * 10; return [t, String(b), String(b + 50), String(b - 50), String(b + 5), '123.45', t + DAY - 1, '11728000.10', 5000 + k, '60.1', '5700000.0', '0']; }).filter((r) => r[0] >= from);
      return { json: rows };
    }
    return { status: 404, json: { code: -1, msg: 'Not found' } };
  };
  return { handler, advance: () => { days = 5; } };
};

module.exports = { createBinanceApi, ORIGIN };
