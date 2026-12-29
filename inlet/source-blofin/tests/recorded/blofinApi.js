'use strict';
// Recorded BloFin public API for the tests, written by hand in the shape of
// the documented API (docs.blofin.com: /api/v1/market/instruments, tickers,
// trades and candles, answers as { code, msg, data } and candles as lists,
// newest first, "before" for newer ones); NOT captured from the real service.
// The prices are made up.

const ORIGIN = 'https://openapi.blofin.com';
const ok = (data) => ({ json: { code: '0', msg: 'success', data } });

const createBlofinApi = () => {
  const trades = [
    { tradeId: '8001', instId: 'BTC-USDT', price: '95000.1', size: '2', side: 'buy', ts: String(Date.UTC(2026, 11, 27, 9, 1)) },
    { tradeId: '8000', instId: 'BTC-USDT', price: '95000.0', size: '1', side: 'sell', ts: String(Date.UTC(2026, 11, 27, 9, 0)) },
  ];
  const candle = (d, c, done = '1') => [String(Date.UTC(2026, 11, d)), '94000', '95500', '93800', String(c), '12000', '120', '11400000', done];
  const candles = [candle(27, 95000.1, '0'), candle(26, 94100), candle(25, 93900)];
  const handler = (req) => {
    if (req.path === '/api/v1/market/instruments') return ok([{ instId: 'BTC-USDT', baseCurrency: 'BTC', quoteCurrency: 'USDT', contractValue: '0.001', listTime: '1597026383085', expireTime: '4133000000000', maxLeverage: '150', minSize: '0.1', lotSize: '0.1', tickSize: '0.1', instType: 'SWAP', contractType: 'linear', maxLimitSize: '100000', maxMarketSize: '6000', state: 'live' }, { instId: 'ETH-USDT', baseCurrency: 'ETH', quoteCurrency: 'USDT', contractValue: '0.01', listTime: '1597026383085', expireTime: '4133000000000', maxLeverage: '100', minSize: '0.1', lotSize: '0.1', tickSize: '0.01', instType: 'SWAP', contractType: 'linear', maxLimitSize: '100000', maxMarketSize: '6000', state: 'live' }]);
    if (req.path === '/api/v1/market/tickers') return ok([{ instId: 'BTC-USDT', last: '95000.1', lastSize: '2', askPrice: '95000.2', askSize: '10', bidPrice: '95000.0', bidSize: '8', high24h: '95500', open24h: '94000', low24h: '93800', volCurrency24h: '120', vol24h: '12000', ts: String(Date.UTC(2026, 11, 27, 9, 2)) }]);
    const id = req.query.get('instId');
    if (id && !['BTC-USDT', 'ETH-USDT'].includes(id)) return { json: { code: '152002', msg: 'Instrument ID does not exist', data: [] } };
    if (req.path === '/api/v1/market/trades') return ok(id === 'BTC-USDT' ? trades.slice(0, Number(req.query.get('limit') || 100)) : []);
    if (req.path === '/api/v1/market/candles') {
      const before = Number(req.query.get('before') || 0);
      return ok(id === 'BTC-USDT' ? candles.filter((k) => Number(k[0]) > before) : []);
    }
    return { status: 404, json: { code: '404', msg: 'Not found', data: [] } };
  };
  return { handler, advance: () => { trades.unshift({ tradeId: '8002', instId: 'BTC-USDT', price: '95010.0', size: '1', side: 'buy', ts: String(Date.UTC(2026, 11, 27, 9, 5)) }); candles[0] = candle(27, 95010, '1'); candles.unshift(candle(28, 95020, '0')); } };
};

module.exports = { createBlofinApi, ORIGIN };
