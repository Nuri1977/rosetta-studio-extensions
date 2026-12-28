'use strict';
// Recorded HTX (Huobi) market API for the tests, written by hand in the shape
// of the documented API (huobiapi.github.io/docs/spot/v1/en: common/timestamp,
// common/symbols, v2/reference/currencies, market/tickers and
// market/history/kline, with errors as status "error" on HTTP 200); NOT
// captured from the real service. The prices in it are made up.

const ORIGIN = 'https://api.huobi.pro';
const TS = 1798372800123;

const createHtxApi = () => {
  const candle = (id, c) => ({ id, open: c - 10, close: c, low: c - 20, high: c + 15, amount: 12.5, vol: c * 12.5, count: 340 });
  const kl = { btcusdt: [candle(1798365600, 97010), candle(1798369200, 97120)], ethusdt: [candle(1798369200, 3412)] };
  const handler = (req) => {
    if (req.path === '/v1/common/timestamp') return { json: { status: 'ok', data: TS } };
    if (req.path === '/v1/common/symbols') return { json: { status: 'ok', data: [{ 'base-currency': 'btc', 'quote-currency': 'usdt', 'price-precision': 2, 'amount-precision': 6, 'symbol-partition': 'main', symbol: 'btcusdt', state: 'online', 'value-precision': 8, 'min-order-amt': 0.0001, 'max-order-amt': 1000, 'min-order-value': 5, 'leverage-ratio': 5, 'api-trading': 'enabled' }, { 'base-currency': 'eth', 'quote-currency': 'usdt', 'price-precision': 2, 'amount-precision': 4, 'symbol-partition': 'main', symbol: 'ethusdt', state: 'online', 'api-trading': 'enabled' }] } };
    if (req.path === '/v2/reference/currencies') return { json: { code: 200, data: [{ currency: 'btc', assetType: 1, instStatus: 'normal', chains: [{ chain: 'btc', displayName: 'BTC', depositStatus: 'allowed', withdrawStatus: 'allowed' }] }] } };
    if (req.path === '/market/tickers') return { json: { status: 'ok', ts: TS, data: [{ symbol: 'btcusdt', open: 96500, high: 97500, low: 96100, close: 97120, amount: 1520.4, vol: 147000000, count: 98000, bid: 97119, bidSize: 0.5, ask: 97121, askSize: 0.3 }, { symbol: 'ethusdt', open: 3390, high: 3430, low: 3370, close: 3412, amount: 21000, vol: 71500000, count: 54000, bid: 3411.9, bidSize: 4, ask: 3412.1, askSize: 2 }] } };
    if (req.path === '/market/history/kline') {
      const s = req.query.get('symbol');
      if (!kl[s]) return { json: { status: 'error', 'err-code': 'invalid-parameter', 'err-msg': `invalid symbol : ${s}`, data: null } };
      if (req.query.get('period') !== '60min' || Number(req.query.get('size')) > 2000) return { json: { status: 'error', 'err-code': 'invalid-parameter', 'err-msg': 'invalid period', data: null } };
      return { json: { ch: `market.${s}.kline.60min`, status: 'ok', ts: TS, data: [...kl[s]].reverse() } };
    }
    return { status: 404, json: { status: 'error', 'err-msg': 'Not Found' } };
  };
  return { handler, advance: () => { kl.btcusdt[1] = candle(1798369200, 97150); kl.btcusdt.push(candle(1798372800, 97200)); } };
};

module.exports = { createHtxApi, ORIGIN };
