'use strict';
// Recorded Coins.ph public API for the tests, written by hand in the shape of
// the documented API (coins-docs.github.io: /openapi/v1/exchangeInfo,
// /openapi/quote/v1/ticker/24hr, /openapi/quote/v1/trades and
// /openapi/quote/v1/klines with candles as lists); NOT captured from the real
// service. The prices are made up.

const ORIGIN = 'https://api.pro.coins.ph';
const DAY = 86400000;

const createCoinsPhApi = () => {
  const trades = [
    { id: 501, price: '5600000', qty: '0.001', quoteQty: '5600', time: Date.UTC(2026, 11, 27, 9, 0), isBuyerMaker: true, isBestMatch: true },
    { id: 502, price: '5601000', qty: '0.002', quoteQty: '11202', time: Date.UTC(2026, 11, 27, 9, 1), isBuyerMaker: false, isBestMatch: true },
  ];
  const kline = (d, close) => [Date.UTC(2026, 11, d), '5500000', '5650000', '5480000', String(close), '12.5', Date.UTC(2026, 11, d) + DAY - 1, '69000000', 340, '6.1', '33600000', '0'];
  const candles = [kline(25, 5550000), kline(26, 5580000), kline(27, 5601000)];
  const handler = (req) => {
    if (req.path === '/openapi/v1/exchangeInfo') return { json: { timezone: 'UTC', serverTime: Date.UTC(2026, 11, 27, 10), exchangeFilters: [], symbols: [{ symbol: 'BTCPHP', status: 'TRADING', baseAsset: 'BTC', baseAssetPrecision: 8, quoteAsset: 'PHP', quotePrecision: 2, quoteAssetPrecision: 2, orderTypes: ['LIMIT', 'MARKET'], filters: [{ filterType: 'PRICE_FILTER', minPrice: '1', maxPrice: '100000000', tickSize: '1' }] }, { symbol: 'ETHPHP', status: 'TRADING', baseAsset: 'ETH', baseAssetPrecision: 8, quoteAsset: 'PHP', quotePrecision: 2, quoteAssetPrecision: 2, orderTypes: ['LIMIT'], filters: [] }] } };
    if (req.path === '/openapi/quote/v1/ticker/24hr') return { json: [{ symbol: 'BTCPHP', priceChange: '50000', priceChangePercent: '0.9', weightedAvgPrice: '5580000', prevClosePrice: '5550000', lastPrice: '5601000', lastQty: '0.002', bidPrice: '5600500', bidQty: '0.1', askPrice: '5601500', askQty: '0.2', openPrice: '5551000', highPrice: '5650000', lowPrice: '5480000', volume: '12.5', quoteVolume: '69000000', openTime: Date.UTC(2026, 11, 26, 10), closeTime: Date.UTC(2026, 11, 27, 10), firstId: 100, lastId: 502, count: 403 }] };
    const sym = req.query.get('symbol');
    if (sym && sym !== 'BTCPHP' && sym !== 'ETHPHP') return { status: 400, json: { code: -1121, msg: 'Invalid symbol.' } };
    if (req.path === '/openapi/quote/v1/trades') return { json: sym === 'BTCPHP' ? trades.slice(-Number(req.query.get('limit') || 500)) : [] };
    if (req.path === '/openapi/quote/v1/klines') {
      const from = Number(req.query.get('startTime') || 0);
      return { json: sym === 'BTCPHP' ? candles.filter((k) => k[0] >= from) : [] };
    }
    return { status: 404, json: { code: -1, msg: 'Not found' } };
  };
  return { handler, advance: () => { trades.push({ id: 503, price: '5602000', qty: '0.001', quoteQty: '5602', time: Date.UTC(2026, 11, 27, 9, 5), isBuyerMaker: true, isBestMatch: true }); candles.push(kline(28, 5610000)); } };
};

module.exports = { createCoinsPhApi, ORIGIN };
