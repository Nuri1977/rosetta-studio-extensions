'use strict';
// Recorded BTC Markets API for the tests, written by hand in the shape of the
// documented public API v3 (docs.btcmarkets.net: v3/time, v3/markets,
// v3/markets/tickers?marketId=..., v3/markets/{id}/trades with limit and
// before, newest first); NOT captured from the real service. The prices in it
// are made up.

const ORIGIN = 'https://api.btcmarkets.net';
const P = '/v3';

const createBtcMarketsApi = () => {
  const trades = [];
  for (let i = 1; i <= 250; i += 1) trades.push({ id: String(7100000000 + i), price: String(152000 + i), amount: '0.01', timestamp: new Date(Date.UTC(2026, 11, 27, 8) + i * 10000).toISOString(), side: i % 2 ? 'Bid' : 'Ask' });
  const handler = (req) => {
    const op = req.path.slice(P.length);
    if (op === '/time') return { json: { timestamp: '2026-12-27T09:00:00.000000Z' } };
    if (op === '/markets') return { json: [{ marketId: 'BTC-AUD', baseAssetName: 'BTC', quoteAssetName: 'AUD', minOrderAmount: '0.0001', maxOrderAmount: '1000000', amountDecimals: '8', priceDecimals: '2', status: 'Online' }, { marketId: 'ETH-AUD', baseAssetName: 'ETH', quoteAssetName: 'AUD', minOrderAmount: '0.001', maxOrderAmount: '1000000', amountDecimals: '8', priceDecimals: '2', status: 'Online' }] };
    if (op === '/markets/tickers') {
      const ids = req.query.getAll('marketId');
      if (!ids.length) return { status: 400, json: { code: 'InvalidMarketId', message: 'marketId is required' } };
      return { json: ids.filter((id) => id === 'BTC-AUD').map((marketId) => ({ marketId, bestBid: '152200.1', bestAsk: '152250.9', lastPrice: '152230', volume24h: '120.5', volumeQte24h: '18300000', price24h: '1200', pricePct24h: '0.79', low24h: '150000', high24h: '153000', timestamp: '2026-12-27T09:00:01.123000Z' })) };
    }
    const m = /^\/markets\/([^/]+)\/trades$/.exec(op);
    if (m) {
      if (m[1] !== 'BTC-AUD') return { status: 400, json: { code: 'InvalidMarketId', message: 'Invalid MarketId' } };
      const limit = Math.min(Number(req.query.get('limit') || 10), 200);
      const before = req.query.has('before') ? Number(req.query.get('before')) : Infinity;
      const page = trades.filter((t) => Number(t.id) < before).sort((a, b) => Number(b.id) - Number(a.id)).slice(0, limit);
      return { json: page, headers: page.length ? { 'BM-BEFORE': page.at(-1).id, 'BM-AFTER': page[0].id } : {} };
    }
    return { status: 404, json: { code: 'NotFound', message: 'Not found' } };
  };
  return { handler, advance: () => { trades.push({ id: '7100000300', price: '152500', amount: '0.5', timestamp: '2026-12-27T09:00:00.000000Z', side: 'Bid' }); } };
};

module.exports = { createBtcMarketsApi, ORIGIN };
