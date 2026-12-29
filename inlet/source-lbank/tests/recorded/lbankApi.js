'use strict';
// Recorded LBank public API for the tests, written by hand in the shape of
// the documented API (www.lbank.com/docs, API v2: currencyPairs.do,
// accuracy.do, ticker/24hr.do, supplement/trades.do, kline.do); NOT captured
// from the real service. The prices are made up.

const ORIGIN = 'https://api.lbkex.com';
const ok = (data) => ({ json: { result: 'true', data, error_code: 0, ts: 1766836800000 } });
const T = Date.UTC(2026, 11, 27, 12);
const D = (d) => Date.UTC(2026, 11, d) / 1000;

const createLbankApi = () => {
  const trades = { btc_usdt: [{ quoteQty: 950, price: 95000, qty: 0.01, id: 'a1', time: T, isBuyerMaker: true }, { quoteQty: 1900, price: 95002, qty: 0.02, id: 'a2', time: T + 1000, isBuyerMaker: false }], eth_usdt: [{ quoteQty: 3400, price: 3400, qty: 1, id: 'b1', time: T + 500, isBuyerMaker: false }] };
  const kl = [[D(20), 94000, 95500, 93800, 95000, 12.5], [D(21), 95000, 96000, 94900, 95200, 10.1]];
  const bad = { json: { result: 'false', error_code: 10008, msg: 'Invalid symbol', ts: 1766836800000 } };
  const handler = (req) => {
    const sym = req.query.get('symbol');
    if (req.path === '/v2/currencyPairs.do') return ok(['btc_usdt', 'eth_usdt']);
    if (req.path === '/v2/accuracy.do') return ok([{ symbol: 'btc_usdt', quantityAccuracy: '4', minTranQua: '0.0001', priceAccuracy: '2' }, { symbol: 'eth_usdt', quantityAccuracy: '4', minTranQua: '0.001', priceAccuracy: '2' }]);
    if (req.path === '/v2/ticker/24hr.do') return sym === 'all' ? ok([{ symbol: 'btc_usdt', ticker: { high: 96000, vol: 1000.5, low: 93800, change: 1.06, turnover: 95000000, latest: 95001 }, timestamp: T + 2000 }]) : bad;
    if (req.path === '/v2/supplement/trades.do') { const from = Number(req.query.get('time') || 0); return trades[sym] ? ok(trades[sym].filter((t) => t.time >= from)) : bad; }
    if (req.path === '/v2/kline.do') { const from = Number(req.query.get('time')); return trades[sym] && req.query.get('type') === 'day1' && from ? ok(kl.filter((k) => k[0] >= from)) : bad; }
    return { status: 404, json: { result: 'false', error_code: 10000, msg: 'Not found' } };
  };
  return { handler, advance: () => { trades.btc_usdt.push({ quoteQty: 2865, price: 95500, qty: 0.03, id: 'a3', time: T + 86400000, isBuyerMaker: true }); kl.push([D(22), 95200, 96100, 95000, 95600, 8.8]); } };
};

module.exports = { createLbankApi, ORIGIN };
