'use strict';
// Recorded NiceHash public API v2 for the tests, written by hand in the shape
// of the documented API (docs.nicehash.com: /main/api/v2/mining/algorithms,
// /main/api/v2/public/simplemultialgo/info, /exchange/api/v2/info/status and
// /exchange/api/v2/info/trades, trade times in microseconds); NOT captured
// from the real service. The figures are made up.

const ORIGIN = 'https://api2.nicehash.com';
const us = (h, m) => Date.UTC(2026, 11, 27, h, m) * 1000;

const createNicehashApi = () => {
  const trades = { LTCBTC: [{ id: 'a1', dir: 'BUY', price: 0.00095, qty: 2, sndQty: 0.0019, time: us(9, 1) }, { id: 'a0', dir: 'SELL', price: 0.00094, qty: 1, sndQty: 0.00094, time: us(9, 0) }], ETHBTC: [] };
  const handler = (req) => {
    if (req.path === '/main/api/v2/mining/algorithms') return { json: { miningAlgorithms: [{ algorithm: 'SCRYPT', title: 'Scrypt', enabled: true, order: 0, displayMiningFactor: 'MH', miningFactor: '1000000', displayMarketFactor: 'TH', marketFactor: '1000000000000', minimalOrderAmount: '0.001', minSpeedLimit: '0.01', maxSpeedLimit: '10000', priceDownStep: '-0.001', minimalPoolDifficulty: '500000', port: 3333, color: '#AFAFAF', ordersEnabled: true, enabledMarkets: 'EU, USA' }, { algorithm: 'KAWPOW', title: 'KawPow', enabled: true, order: 1, displayMiningFactor: 'MH', miningFactor: '1000000', displayMarketFactor: 'TH', marketFactor: '1000000000000', minimalOrderAmount: '0.001', minSpeedLimit: '0.01', maxSpeedLimit: '5000', priceDownStep: '-0.0001', minimalPoolDifficulty: '1000', port: 3385, color: '#5C9AD3', ordersEnabled: true, enabledMarkets: 'EU, USA' }] } };
    if (req.path === '/main/api/v2/public/simplemultialgo/info') return { json: { miningAlgorithms: [{ algorithm: 'SCRYPT', title: 'Scrypt', speed: '1250.5', paying: '0.00012' }, { algorithm: 'KAWPOW', title: 'KawPow', speed: '310.2', paying: '0.82' }] } };
    if (req.path === '/exchange/api/v2/info/status') return { json: { symbols: [{ symbol: 'LTCBTC', status: 'TRADING', baseAsset: 'LTC', baseAssetPrecision: 8, quoteAsset: 'BTC', quotePrecision: 8, priceStep: 0.000001, secMinAmount: 0.0001, secMaxAmount: 10, primMinAmount: 0.01, primMaxAmount: 1000 }] } };
    if (req.path === '/exchange/api/v2/info/trades') {
      const m = req.query.get('market');
      if (!trades[m]) return { status: 400, json: { error_id: 'e-1', errors: [{ code: 500, message: 'Market not found' }] } };
      return { json: trades[m].slice(0, Number(req.query.get('limit') || 25)) };
    }
    return { status: 404, json: { error_id: 'e-2', errors: [{ code: 404, message: 'Not found' }] } };
  };
  return { handler, advance: () => { trades.LTCBTC.unshift({ id: 'a2', dir: 'BUY', price: 0.00096, qty: 1, sndQty: 0.00096, time: us(9, 5) }); } };
};

module.exports = { createNicehashApi, ORIGIN };
