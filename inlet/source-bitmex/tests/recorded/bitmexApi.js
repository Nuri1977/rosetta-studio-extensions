'use strict';
// Recorded BitMEX answers for the tests, written by hand in the shape of the
// BitMEX REST API documentation (www.bitmex.com/api/explorer); NOT captured
// from the real service. Every price in it is made up.
//
// /instrument?symbol= is a list of one instrument; /funding and
// /trade/bucketed take symbol, startTime, count (at most 1000), start (an
// offset) and reverse, and give lists oldest first: funding every 8 hours,
// daily buckets stamped at the end of their day. An unknown symbol is an
// empty list on the history and on /instrument.

const ORIGIN = 'https://www.bitmex.com';
const D = 86400000;

const createBitmexApi = (todayMs) => {
  const PRICES = { XBTUSD: 95000, ETHUSD: 3400 };
  let last = todayMs;
  const handler = (req) => {
    const symbol = req.query.get('symbol');
    const p = PRICES[symbol];
    if (req.path === '/api/v1/instrument') return { json: p ? [{ symbol, rootSymbol: symbol.slice(0, 3), state: 'Open', typ: 'FFWCSX', listing: '2016-05-13T12:00:00.000Z', front: '2016-05-13T12:00:00.000Z', expiry: null, settle: null, underlying: symbol.slice(0, 3), quoteCurrency: 'USD', positionCurrency: 'USD', settlCurrency: 'XBt', tickSize: 0.5, multiplier: -100000000, lotSize: 100, makerFee: 0.0005, takerFee: 0.0005, fundingRate: 0.0001, indicativeFundingRate: 0.0001, fundingTimestamp: new Date(todayMs + 4 * 3600000).toISOString(), prevClosePrice: p, lastPrice: p + 10, markPrice: p + 5, indicativeSettlePrice: p + 4, fairBasis: 1, openInterest: 300000000, openValue: 5000000000, volume24h: 40000000, turnover24h: 60000000000, highPrice: p * 1.02, lowPrice: p * 0.98, timestamp: new Date(todayMs).toISOString() }] : [] };
    const step = req.path === '/api/v1/funding' ? D / 3 : req.path === '/api/v1/trade/bucketed' ? D : 0;
    if (!step) return { status: 404, json: { error: { message: 'Not Found', name: 'HTTPError' } } };
    if (step === D && req.query.get('binSize') !== '1d') return { status: 400, json: { error: { message: 'test expects binSize 1d', name: 'ValidationError' } } };
    const count = Number(req.query.get('count') || 100);
    if (count > 1000) return { status: 400, json: { error: { message: 'count must be at most 1000', name: 'ValidationError' } } };
    if (!p) return { json: [] };
    const from = Date.parse(req.query.get('startTime'));
    const offset = Number(req.query.get('start') || 0);
    const all = [];
    for (let t = Math.ceil(from / step) * step; t <= last; t += step) all.push(t);
    const rows = all.slice(offset, offset + count).map((t) => (step === D
      ? { timestamp: new Date(t).toISOString(), symbol, open: p, high: p + 100, low: p - 100, close: p + ((t / D) % 30), trades: 1000, volume: 2000000, vwap: p + 1, lastSize: 100, turnover: 2100000000, homeNotional: 21, foreignNotional: 2000000 }
      : { timestamp: new Date(t).toISOString(), symbol, fundingInterval: '2000-01-01T08:00:00.000Z', fundingRate: 0.0001, fundingRateDaily: 0.0003 }));
    return { json: rows };
  };
  const advance = () => { last += 2 * D; };
  return { handler, advance };
};

module.exports = { createBitmexApi, ORIGIN };
