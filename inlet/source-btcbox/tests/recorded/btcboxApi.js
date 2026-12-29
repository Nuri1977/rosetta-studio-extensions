'use strict';
// Recorded BtcBox public API v1 for the tests, written by hand in the shape of
// the documented API (btcbox.co.jp/help/api: /ticker, /depth and /orders,
// each with coin=, depth levels as [price, amount] and trade dates as unix
// seconds in text); NOT captured from the real service. The prices are made up.

const ORIGIN = 'https://www.btcbox.co.jp';
const P = '/api/v1';
const s = (h, m) => String(Date.UTC(2026, 11, 27, h, m) / 1000);

const createBtcboxApi = () => {
  const trades = { btc: [{ date: s(8, 0), price: 14800000, amount: 0.01, tid: 501, type: 'buy' }, { date: s(8, 5), price: 14801000, amount: 0.02, tid: 502, type: 'sell' }], eth: [{ date: s(8, 1), price: 530000, amount: 0.5, tid: 77, type: 'buy' }] };
  const handler = (req) => {
    const op = req.path.slice(P.length); const coin = req.query.get('coin') || 'btc';
    if (!trades[coin]) return { json: { result: false, code: 'coin_not_supported', message: 'Coin not supported' } };
    if (op === '/ticker') return { json: coin === 'btc' ? { high: 14900000, low: 14700000, buy: 14800500, sell: 14801500, last: 14801000, vol: 120.5, volume: 1783000000 } : { high: 540000, low: 520000, buy: 529900, sell: 530100, last: 530000, vol: 900, volume: 477000000 } };
    if (op === '/depth') return { json: { asks: [[coin === 'btc' ? 14802000 : 530200, 0.4], [coin === 'btc' ? 14801500 : 530100, 0.2]], bids: [[coin === 'btc' ? 14800500 : 529900, 0.3]] } };
    if (op === '/orders') return { json: trades[coin] };
    return { status: 404, json: { result: false, code: 'not_found' } };
  };
  return { handler, advance: () => { trades.btc.push({ date: s(8, 10), price: 14805000, amount: 0.01, tid: 503, type: 'buy' }); } };
};

module.exports = { createBtcboxApi, ORIGIN };
