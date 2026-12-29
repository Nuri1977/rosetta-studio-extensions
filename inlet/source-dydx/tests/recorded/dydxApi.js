'use strict';
// Recorded dYdX indexer API v4 for the tests, written by hand in the shape of
// the documented API (docs.dydx.xyz: /perpetualMarkets keyed by ticker,
// /trades/perpetualMarket, /candles/perpetualMarkets and /historicalFunding,
// numbers and heights as text, times as ISO text); NOT captured from the real
// service. The prices are made up.

const ORIGIN = 'https://indexer.dydx.trade';
const iso = (d, h = 0, m = 0) => new Date(Date.UTC(2026, 11, d, h, m)).toISOString();
const market = (t, id, px) => ({ clobPairId: id, ticker: t, status: 'ACTIVE', oraclePrice: String(px), priceChange24H: '120.5', volume24H: '250000000.12', trades24H: 41000, nextFundingRate: '0.0000125', initialMarginFraction: '0.05', maintenanceMarginFraction: '0.03', openInterest: '900.5', atomicResolution: -10, quantumConversionExponent: -9, tickSize: '1', stepSize: '0.0001', stepBaseQuantums: 1000000, subticksPerTick: 100000, marketType: 'CROSS' });

const createDydxApi = () => {
  const trades = { 'BTC-USD': [{ id: '0254b37a0000000200000002', side: 'BUY', size: '0.01', price: '95000', type: 'LIMIT', createdAt: iso(27, 9, 1), createdAtHeight: '40000002' }, { id: '0254b3790000000200000001', side: 'SELL', size: '0.02', price: '94990', type: 'LIMIT', createdAt: iso(27, 9, 0), createdAtHeight: '40000001' }], 'ETH-USD': [{ id: '0254b3780000000200000005', side: 'SELL', size: '1.5', price: '3400', type: 'LIQUIDATED', createdAt: iso(27, 8, 59), createdAtHeight: '40000000' }] };
  const candle = (t, d, o) => ({ startedAt: iso(d), ticker: t, resolution: '1DAY', low: String(o - 200), high: String(o + 300), open: String(o), close: String(o + 100), baseTokenVolume: '2500.5', usdVolume: '237000000.5', trades: 40000, startingOpenInterest: '880.1', id: `${t}-${d}` });
  const candles = { 'BTC-USD': [candle('BTC-USD', 27, 94100), candle('BTC-USD', 26, 94000)], 'ETH-USD': [candle('ETH-USD', 27, 3400)] };
  const funding = { 'BTC-USD': [{ ticker: 'BTC-USD', rate: '0.000013', price: '95000.1', effectiveAtHeight: '39999000', effectiveAt: iso(27, 9) }, { ticker: 'BTC-USD', rate: '0.0000125', price: '94900', effectiveAtHeight: '39997000', effectiveAt: iso(27, 8) }], 'ETH-USD': [{ ticker: 'ETH-USD', rate: '0.00001', price: '3399', effectiveAtHeight: '39999000', effectiveAt: iso(27, 9) }] };
  const nf = (t) => ({ status: 404, json: { errors: [{ msg: `${t} not found in markets of type PerpetualMarket` }] } });
  const handler = (req) => {
    let m;
    if (req.path === '/v4/perpetualMarkets') return { json: { markets: { 'BTC-USD': market('BTC-USD', '0', 95000), 'ETH-USD': market('ETH-USD', '1', 3400), 'SOL-USD': market('SOL-USD', '2', 190) } } };
    if ((m = req.path.match(/^\/v4\/trades\/perpetualMarket\/(.+)$/))) return trades[m[1]] ? { json: { trades: trades[m[1]].slice(0, Number(req.query.get('limit') || 100)) } } : nf(m[1]);
    if ((m = req.path.match(/^\/v4\/candles\/perpetualMarkets\/(.+)$/))) {
      if (!candles[m[1]]) return nf(m[1]);
      if (req.query.get('resolution') !== '1DAY') return { status: 400, json: { errors: [{ msg: 'resolution must be a valid Candle Resolution' }] } };
      const from = req.query.get('fromISO');
      return { json: { candles: candles[m[1]].filter((c) => !from || c.startedAt >= from) } };
    }
    if ((m = req.path.match(/^\/v4\/historicalFunding\/(.+)$/))) return funding[m[1]] ? { json: { historicalFunding: funding[m[1]] } } : nf(m[1]);
    return { status: 404, json: { errors: [{ msg: 'Not found' }] } };
  };
  return { handler, advance: () => { trades['BTC-USD'].unshift({ id: '0254b37b0000000200000003', side: 'BUY', size: '0.03', price: '95100', type: 'LIMIT', createdAt: iso(27, 9, 5), createdAtHeight: '40000010' }); funding['BTC-USD'].unshift({ ticker: 'BTC-USD', rate: '0.000014', price: '95100', effectiveAtHeight: '40001000', effectiveAt: iso(27, 10) }); candles['BTC-USD'][0] = { ...candles['BTC-USD'][0], close: '94600' }; } };
};

module.exports = { createDydxApi, ORIGIN };
