'use strict';
// Recorded Bitrue API for the tests, written by hand in the shape of the
// documented public spot API (github.com/Bitrue-exchange/Spot-official-api-docs:
// api/v1/time, exchangeInfo, ticker/24hr, and trades?symbol=&limit=); NOT
// captured from the real service. The prices are made up.

const ORIGIN = 'https://openapi.bitrue.com';
const P = '/api/v1';
const tick = (symbol, last) => ({ symbol, priceChange: '1210.1', priceChangePercent: '1.29', weightedAvgPrice: String(last * 0.99), prevClosePrice: String(last * 0.987), lastPrice: String(last), lastQty: '0.01', bidPrice: String(last - 1), askPrice: String(last + 1), openPrice: String(last * 0.987), highPrice: String(last * 1.005), lowPrice: String(last * 0.98), volume: '1520.5', quoteVolume: '144450000', openTime: 1766743300000, closeTime: 1766829700000, firstId: 1, lastId: 99, count: 99 });

const createBitrueApi = () => {
  const trades = [
    { id: 40500001, price: '95000.00', qty: '0.0010', time: 1766829600000, isBuyerMaker: false, isBestMatch: true },
    { id: 40500002, price: '95010.10', qty: '0.0025', time: 1766829660000, isBuyerMaker: true, isBestMatch: true },
  ];
  const handler = (req) => {
    const op = req.path.slice(P.length);
    if (op === '/time') return { json: { serverTime: 1766829700000 } };
    if (op === '/exchangeInfo') return { json: { timezone: 'UTC', serverTime: 1766829700000, rateLimits: [], exchangeFilters: [], symbols: [{ symbol: 'BTCUSDT', status: 'TRADING', baseAsset: 'btc', baseAssetPrecision: 5, quoteAsset: 'usdt', quotePrecision: 2, orderTypes: ['MARKET', 'LIMIT'], icebergAllowed: false, filters: [{ filterType: 'PRICE_FILTER', minPrice: '0.01', maxPrice: '1000000', tickSize: '0.01' }] }] } };
    if (op === '/ticker/24hr') return { json: [tick('BTCUSDT', 95010.1), tick('ETHUSDT', 3400.5)] };
    if (op === '/trades') {
      if (req.query.get('symbol') !== 'BTCUSDT') return { status: 400, json: { code: -1121, msg: 'Invalid symbol.' } };
      return { json: trades };
    }
    return { status: 404, json: { code: -1, msg: 'Not found' } };
  };
  return { handler, advance: () => { trades.push({ id: 40500003, price: '95020.00', qty: '0.0005', time: 1766829720000, isBuyerMaker: false, isBestMatch: true }); } };
};

module.exports = { createBitrueApi, ORIGIN };
