'use strict';
// Recorded VALR public API for the tests, written by hand in the shape of the
// documented API (docs.valr.com: /v1/public/currencies, /v1/public/pairs,
// /v1/public/marketsummary and /v1/public/:pair/trades, newest first, paged
// with beforeId); NOT captured from the real service. The prices are made up.

const ORIGIN = 'https://api.valr.com';
let n = 0;
const trade = (pair, tradedAt, price) => { n += 1; return { price: String(price), quantity: '0.01', currencyPair: pair, tradedAt, takerSide: n % 2 ? 'buy' : 'sell', sequenceId: n, id: `t-${String(n).padStart(4, '0')}`, quoteVolume: String(price / 100) }; };

const createValrApi = () => {
  const trades = { BTCZAR: [], ETHZAR: [] };
  for (let i = 0; i < 120; i += 1) trades.BTCZAR.push(trade('BTCZAR', new Date(Date.UTC(2026, 11, 20, 10, i)).toISOString(), 1800000 + i));
  trades.ETHZAR.push(trade('ETHZAR', '2026-12-20T11:00:00.000Z', 60000), trade('ETHZAR', '2026-11-01T11:00:00.000Z', 50000));
  const handler = (req) => {
    if (req.path === '/v1/public/currencies') return { json: [{ symbol: 'BTC', isActive: true, shortName: 'BTC', longName: 'Bitcoin', decimalPlaces: '8', withdrawalDecimalPlaces: '8', collateral: true, collateralWeight: '0.95' }, { symbol: 'ZAR', isActive: true, shortName: 'ZAR', longName: 'Rand', decimalPlaces: '2', withdrawalDecimalPlaces: '2', collateral: true, collateralWeight: '1' }] };
    if (req.path === '/v1/public/pairs') return { json: [{ symbol: 'BTCZAR', baseCurrency: 'BTC', quoteCurrency: 'ZAR', shortName: 'BTC/ZAR', active: true, minBaseAmount: '0.0001', maxBaseAmount: '2', minQuoteAmount: '10', maxQuoteAmount: '100000', tickSize: '1', baseDecimalPlaces: '8', marginTradingAllowed: true, currencyPairType: 'SPOT' }] };
    if (req.path === '/v1/public/marketsummary') return { json: [{ currencyPair: 'BTCZAR', askPrice: '1800200', bidPrice: '1800100', lastTradedPrice: '1800119', previousClosePrice: '1790000', baseVolume: '12.5', quoteVolume: '22500000', highPrice: '1810000', lowPrice: '1780000', created: '2026-12-21T09:00:00.000Z', changeFromPrevious: '0.57', markPrice: '1800150' }] };
    const m = req.path.match(/^\/v1\/public\/([A-Z0-9]+)\/trades$/);
    if (m) {
      if (!trades[m[1]]) return { status: 400, json: { code: -1, message: 'Invalid currency pair' } };
      const limit = Number(req.query.get('limit') || 100); const before = req.query.get('beforeId'); const since = req.query.get('startTime');
      let list = [...trades[m[1]]].sort((a, b) => b.sequenceId - a.sequenceId);
      if (since) list = list.filter((t) => t.tradedAt >= since);
      if (before) { const i = list.findIndex((t) => t.id === before); if (i < 0) return { status: 400, json: { message: 'Unknown beforeId' } }; list = list.slice(i + 1); }
      return { json: list.slice(0, limit) };
    }
    return { status: 404, json: { message: 'Not found' } };
  };
  return { handler, advance: () => { trades.BTCZAR.push(trade('BTCZAR', '2026-12-21T08:00:00.000Z', 1800500)); } };
};

module.exports = { createValrApi, ORIGIN };
