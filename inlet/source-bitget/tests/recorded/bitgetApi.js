'use strict';
// Recorded Bitget public spot API for the tests, written by hand in the shape
// of the documented API (bitget.com/api-doc/spot: public/time, spot/public/
// symbols, spot/public/coins, spot/market/tickers and spot/market/candles with
// granularity, startTime, endTime and limit); NOT captured from the real
// service. The prices in it are made up.

const ORIGIN = 'https://api.bitget.com';
const H = 3600000;
const T0 = Date.parse('2026-12-27T10:00:00Z');

const createBitgetApi = () => {
  const c = (t, p) => [String(t), String(p - 10), String(p + 12), String(p - 25), String(p), '3.2', String(p * 3.2), String(p * 3.2)];
  const kl = { BTCUSDT: [c(T0 - 50 * 24 * H, 91000), c(T0, 97000), c(T0 + H, 97100)], ETHUSDT: [c(T0 + H, 3410)] };
  const ok = (data) => ({ json: { code: '00000', msg: 'success', requestTime: T0 + 2 * H, data } });
  const handler = (req) => {
    if (req.path === '/api/v2/public/time') return ok({ serverTime: String(T0 + 2 * H) });
    if (req.path === '/api/v2/spot/public/symbols') return ok([{ symbol: 'BTCUSDT', baseCoin: 'BTC', quoteCoin: 'USDT', minTradeAmount: '0', maxTradeAmount: '10000000000', takerFeeRate: '0.001', makerFeeRate: '0.001', pricePrecision: '2', quantityPrecision: '6', quotePrecision: '8', status: 'online', minTradeUSDT: '1', buyLimitPriceRatio: '0.05', sellLimitPriceRatio: '0.05', areaSymbol: 'no', openTime: '', offTime: '' }, { symbol: 'ETHUSDT', baseCoin: 'ETH', quoteCoin: 'USDT', status: 'online' }]);
    if (req.path === '/api/v2/spot/public/coins') return ok([{ coinId: '1', coin: 'BTC', transfer: 'true', chains: [{ chain: 'BTC', needTag: 'false', withdrawable: 'true', rechargeable: 'true' }] }]);
    if (req.path === '/api/v2/spot/market/tickers') return ok([{ symbol: 'BTCUSDT', high24h: '97500', open: '96000', lastPr: '97100', low24h: '95800', quoteVolume: '120000000', baseVolume: '1240.5', usdtVolume: '120000000', bidPr: '97099', askPr: '97101', bidSz: '0.4', askSz: '0.2', openUtc: '96200', ts: String(T0 + 2 * H), changeUtc24h: '0.0094', change24h: '0.0114' }]);
    if (req.path === '/api/v2/spot/market/candles') {
      const s = req.query.get('symbol'); const a = Number(req.query.get('startTime')); const b = Number(req.query.get('endTime'));
      if (!kl[s]) return { status: 400, json: { code: '40034', msg: `Parameter ${s} does not exist`, requestTime: 0, data: null } };
      if (req.query.get('granularity') !== '1h' || !a || !b || b - a > 1000 * H) return { status: 400, json: { code: '40017', msg: 'Parameter verification failed', data: null } };
      return ok(kl[s].filter((x) => Number(x[0]) >= a && Number(x[0]) <= b));
    }
    return { status: 404, json: { code: '40404', msg: 'Request URL NOT FOUND' } };
  };
  return { handler, advance: () => { kl.BTCUSDT[2] = c(T0 + H, 97150); kl.BTCUSDT.push(c(T0 + 2 * H, 97200)); } };
};

module.exports = { createBitgetApi, ORIGIN };
