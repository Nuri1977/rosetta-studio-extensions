'use strict';
// Recorded Coincheck API for the tests, written by hand in the shape of the
// documented public API (coincheck.com/documents/exchange/api:
// api/exchange_status, api/ticker, api/rate/{pair} and api/trades with
// limit, order, starting_after and ending_before); NOT captured from the real
// service. The prices in it are made up.

const ORIGIN = 'https://coincheck.com';
const P = '/api';

const createCoincheckApi = () => {
  const trades = [];
  for (let i = 1; i <= 150; i += 1) trades.push({ id: 270000000 + i, amount: '0.005', rate: String(15000000 + i * 10), pair: 'btc_jpy', order_type: i % 2 ? 'buy' : 'sell', created_at: new Date(Date.UTC(2026, 11, 27, 9, 0, i)).toISOString() });
  const handler = (req) => {
    const op = req.path.slice(P.length);
    const pair = req.query.get('pair');
    if (op === '/exchange_status') return { json: { exchange_status: [{ pair: 'btc_jpy', status: 'available', timestamp: 1766826000, availability: { order: true, market_order: true, cancel: true } }, { pair: 'eth_jpy', status: 'available', timestamp: 1766826000, availability: { order: true, market_order: false, cancel: true } }] } };
    if (op === '/rate/btc_jpy') return { json: { rate: '15001500.0' } };
    if (op.startsWith('/rate/')) return { status: 400, json: { success: false, error: 'invalid pair' } };
    if (pair !== 'btc_jpy') return { status: 400, json: { success: false, error: 'invalid pair' } };
    if (op === '/ticker') return { json: { last: 15001500, bid: 15001000, ask: 15002000, high: 15100000, low: 14900000, volume: 1234.56, timestamp: 1766826300 } };
    if (op === '/trades') {
      const limit = Math.min(Number(req.query.get('limit') || 10), 100);
      const after = req.query.has('starting_after') ? Number(req.query.get('starting_after')) : Infinity;
      const before = req.query.has('ending_before') ? Number(req.query.get('ending_before')) : -Infinity;
      const data = trades.filter((t) => t.id < after && t.id > before).sort((a, b) => b.id - a.id).slice(0, limit);
      return { json: { success: true, pagination: { limit, order: 'desc', starting_after: req.query.get('starting_after'), ending_before: req.query.get('ending_before') }, data } };
    }
    return { status: 404, json: { success: false, error: 'Not found' } };
  };
  return { handler, advance: () => { trades.push({ id: 270000200, amount: '0.1', rate: '15010000.0', pair: 'btc_jpy', order_type: 'buy', created_at: '2026-12-27T10:00:00.000Z' }); } };
};

module.exports = { createCoincheckApi, ORIGIN };
