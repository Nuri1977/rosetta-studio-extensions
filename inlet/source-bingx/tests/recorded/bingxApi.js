'use strict';
// Recorded BingX answers for the tests, written by hand in the shape of the
// BingX public API documentation (bingx-api.github.io/docs); NOT captured
// from the real service. Every price and trade in it is made up.
//
// /openApi/spot/v1/common/symbols gives { data: { symbols } };
// /openApi/spot/v1/ticker/24hr?timestamp=, /openApi/swap/v2/quote/contracts
// and /openApi/spot/v1/market/trades?symbol=&limit= (at most 100, newest
// first) give { code: 0, msg, data: [...] }. A refusal is an HTTP 200 answer
// with another code.

const ORIGIN = 'https://open-api.bingx.com';
const M = 60000;

const createBingxApi = (nowMs) => {
  const P = { 'BTC-USDT': 97000, 'ETH-USDT': 3400, 'SOL-USDT': 190 };
  let last = nowMs - 200 * M;
  const ok = (data) => ({ json: { code: 0, msg: '', debugMsg: '', data } });
  const err = (code, msg) => ({ json: { code, msg, debugMsg: '', data: {} } });
  const handler = (req) => {
    const p = req.path.replace('/openApi', '');
    if (p === '/spot/v1/common/symbols') return ok({ symbols: Object.keys(P).map((s) => ({ symbol: s, minQty: 0.0001, maxQty: 100, minNotional: 2, maxNotional: 1000000, status: 1, tickSize: 0.01, stepSize: 0.0001, apiStateSell: true, apiStateBuy: true, timeOnline: 1650000000000, offTime: 0, maintainTime: 0 })) });
    if (p === '/spot/v1/ticker/24hr') {
      if (!req.query.get('timestamp')) return err(100400, 'timestamp is required');
      return ok(Object.entries(P).map(([s, px]) => ({ symbol: s, openPrice: String(px * 0.99), highPrice: String(px * 1.02), lowPrice: String(px * 0.98), lastPrice: String(px), priceChange: String(px * 0.01), priceChangePercent: '1.01%', volume: '123.4', quoteVolume: '12345678', openTime: last - 86400000, closeTime: last, askPrice: px + 0.5, askQty: 0.2, bidPrice: px - 0.5, bidQty: 0.3 })));
    }
    if (p === '/swap/v2/quote/contracts') return ok(Object.keys(P).map((s, i) => ({ contractId: String(100 + i), symbol: s, quantityPrecision: 4, pricePrecision: 1, takerFeeRate: 0.0005, makerFeeRate: 0.0002, tradeMinQuantity: 0.0001, tradeMinUSDT: 2, currency: 'USDT', asset: s.split('-')[0], status: 1, apiStateOpen: 'true', apiStateClose: 'true', launchTime: 1650000000000 })));
    if (p !== '/spot/v1/market/trades') return { status: 404, json: { code: 100404, msg: 'Not found' } };
    const s = req.query.get('symbol');
    if (!P[s]) return err(100204, `symbol ${s} does not exist`);
    const n = Math.min(Number(req.query.get('limit') || 100), 100);
    const off = Object.keys(P).indexOf(s);
    const out = [];
    for (let t = last, i = 0; i < n; t -= M, i += 1) out.push({ id: String((t / M) * 3 + off), price: P[s] + (t / M) % 4, qty: 0.005, time: t, buyerMaker: (t / M) % 2 === 0 });
    return ok(out);
  };
  const advance = () => { last += 12 * M; };
  return { handler, advance };
};

module.exports = { createBingxApi, ORIGIN };
