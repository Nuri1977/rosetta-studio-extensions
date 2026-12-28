'use strict';
// Recorded Poloniex answers for the tests, written by hand in the shape of
// the Poloniex spot API documentation (api-docs.poloniex.com/spot); NOT
// captured from the real service. Every price in it is made up.
//
// /markets/{symbol} is a list of one market; /markets/{symbol}/ticker24h is
// one ticker; /markets/{symbol}/candles takes interval, startTime, endTime
// (milliseconds) and limit (at most 500), and gives lists oldest first. An
// unknown market is a 400 { code, message }.

const ORIGIN = 'https://api.poloniex.com';
const D = 86400000;

const createPoloniexApi = (todayMs) => {
  const PRICES = { BTC_USDT: 95000, ETH_USDT: 3400 };
  let last = todayMs;
  const bad = (s) => ({ status: 400, json: { code: 21601, message: `Invalid symbol: ${s}` } });
  const handler = (req) => {
    const m = /^\/markets\/([^/]+)(\/[a-z0-9]+)?$/.exec(req.path);
    if (!m) return { status: 404, json: { code: 404, message: 'Not found' } };
    const p = PRICES[m[1]];
    if (!p) return bad(m[1]);
    const [base, quote] = m[1].split('_');
    if (!m[2]) return { json: [{ symbol: m[1], baseCurrencyName: base, quoteCurrencyName: quote, displayName: `${base}/${quote}`, state: 'NORMAL', visibleStartTime: 1659018816626, tradableStartTime: 1659018816626, symbolTradeLimit: { symbol: m[1], priceScale: 2, quantityScale: 6, amountScale: 2, minQuantity: '0.000001', minAmount: '1', highestBid: '0', lowestAsk: '0' }, crossMargin: { supportCrossMargin: true, maxLeverage: 3 } }] };
    if (m[2] === '/ticker24h') return { json: { symbol: m[1], open: String(p), low: String(p * 0.97), high: String(p * 1.02), close: String(p * 1.01), quantity: '120.5', amount: String(120.5 * p), tradeCount: 4321, startTime: todayMs, closeTime: todayMs + D, displayName: `${base}/${quote}`, dailyChange: '0.01', bid: String(p - 1), bidQuantity: '1', ask: String(p + 1), askQuantity: '1', ts: todayMs + 3600000, markPrice: String(p) } };
    if (m[2] !== '/candles') return { status: 404, json: { code: 404, message: 'Not found' } };
    if (req.query.get('interval') !== 'DAY_1') return { status: 400, json: { code: 400, message: 'test expects DAY_1' } };
    const limit = Math.min(Number(req.query.get('limit') || 100), 500);
    const from = Number(req.query.get('startTime')); const to = Number(req.query.get('endTime'));
    const out = [];
    for (let t = Math.ceil(from / D) * D; t <= Math.min(to, last) && out.length < limit; t += D) {
      const o = p + ((t / D) % 40);
      out.push([String(o - 10), String(o + 10), String(o), String(o + 2), String(o * 5), '5', String(o * 2), '2', 50, t + D - 1, String(o + 1), 'DAY_1', t, t + D - 1]);
    }
    return { json: out };
  };
  const advance = () => { last += 2 * D; };
  return { handler, advance };
};

module.exports = { createPoloniexApi, ORIGIN };
