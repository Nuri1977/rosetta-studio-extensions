'use strict';
// Recorded GOPAX public REST API for the tests, written by hand in the shape of
// the documented API (gopax.github.io/API: /assets, /trading-pairs,
// /trading-pairs/stats, /trading-pairs/{pair}/trades newest first and
// /trading-pairs/{pair}/candles as [time_ms, low, high, open, close, volume]
// rows); NOT captured from the real service. The prices are made up.

const ORIGIN = 'https://api.gopax.co.kr';
const iso = (h, m) => new Date(Date.UTC(2026, 11, 27, h, m)).toISOString();
const day = (d) => Date.UTC(2026, 11, d);

const createGopaxApi = () => {
  const trades = { 'BTC-KRW': [{ time: iso(9, 1), date: Date.UTC(2026, 11, 27, 9, 1) / 1000, id: 1002, price: 140000000, amount: 0.01, side: 'buy' }, { time: iso(9, 0), date: Date.UTC(2026, 11, 27, 9, 0) / 1000, id: 1001, price: 139990000, amount: 0.02, side: 'sell' }], 'ETH-KRW': [{ time: iso(8, 59), date: Date.UTC(2026, 11, 27, 8, 59) / 1000, id: 501, price: 5000000, amount: 1.5, side: 'sell' }] };
  const candles = { 'BTC-KRW': [[day(26), 138000000, 141000000, 139000000, 140000000, 120.5], [day(27), 139500000, 141500000, 140000000, 140500000, 99.1]], 'ETH-KRW': [[day(27), 4900000, 5100000, 4950000, 5000000, 800]] };
  const handler = (req) => {
    if (req.path === '/assets') return { json: [{ id: 'KRW', name: 'Korean Won', scale: 0, withdrawalFee: 1000, withdrawalAmountMin: 5000 }, { id: 'BTC', name: 'Bitcoin', scale: 8, withdrawalFee: 0.0005, withdrawalAmountMin: 0.001 }] };
    if (req.path === '/trading-pairs') return { json: [{ id: 1, name: 'BTC-KRW', baseAsset: 'BTC', quoteAsset: 'KRW', baseAssetScale: 8, quoteAssetScale: 0, priceMin: 1, restApiOrderAmountMin: { limitAsk: { amount: 10000, unit: 'KRW' } }, restApiOrderAmountMax: null, makerFeePercent: 0.2, takerFeePercent: 0.2, isActive: true }, { id: 2, name: 'ETH-KRW', baseAsset: 'ETH', quoteAsset: 'KRW', baseAssetScale: 8, quoteAssetScale: 0, priceMin: 1, makerFeePercent: 0.2, takerFeePercent: 0.2, isActive: true }] };
    if (req.path === '/trading-pairs/stats') return { json: [{ name: 'BTC-KRW', open: 139000000, high: 141500000, low: 138500000, close: 140500000, volume: 99.1, time: iso(9, 2) }] };
    let m;
    if ((m = req.path.match(/^\/trading-pairs\/([^/]+)\/trades$/))) return trades[m[1]] ? { json: trades[m[1]].slice(0, Number(req.query.get('limit') || 100)) } : { status: 404, json: { errorMessage: 'trading pair not found', errorCode: 10002 } };
    if ((m = req.path.match(/^\/trading-pairs\/([^/]+)\/candles$/))) {
      if (!candles[m[1]]) return { status: 404, json: { errorMessage: 'trading pair not found', errorCode: 10002 } };
      if (req.query.get('interval') !== '1440' || !req.query.get('start')) return { status: 400, json: { errorMessage: 'invalid parameter', errorCode: 10000 } };
      return { json: candles[m[1]].filter((c) => c[0] >= Number(req.query.get('start'))) };
    }
    return { status: 404, json: { errorMessage: 'Not found' } };
  };
  return { handler, advance: () => { trades['BTC-KRW'].unshift({ time: iso(9, 5), date: Date.UTC(2026, 11, 27, 9, 5) / 1000, id: 1003, price: 140100000, amount: 0.03, side: 'buy' }); candles['BTC-KRW'][1] = [day(27), 139500000, 141500000, 140000000, 140900000, 101]; } };
};

module.exports = { createGopaxApi, ORIGIN };
