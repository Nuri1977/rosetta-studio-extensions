'use strict';
// Recorded Paymium public API v1 for the tests, written by hand in the shape
// of the documented API (github.com/Paymium/api-documentation:
// /data/eur/ticker, /data/eur/depth and /data/eur/trades?since=, trades
// oldest first); NOT captured from the real service. The prices are made up.

const ORIGIN = 'https://paymium.com';
const P = '/api/v1/data/eur';
const at = (h, m) => Date.UTC(2026, 11, 27, h, m) / 1000;

const createPaymiumApi = () => {
  const trade = (n, h, m, price) => ({ uuid: `t-${n}`, side: n % 2 ? 'buy' : 'sell', currency: 'EUR', created_at: new Date(at(h, m) * 1000).toISOString(), created_at_int: at(h, m), price: String(price), traded_btc: '0.01', traded_currency: String(price / 100) });
  const trades = [trade(1, 8, 0, 90000), trade(2, 8, 30, 90100), trade(3, 9, 0, 90200), { ...trade(0, 8, 0, 80000), uuid: 't-old', created_at: '2026-11-01T08:00:00.000Z', created_at_int: Date.UTC(2026, 10, 1, 8) / 1000 }];
  const handler = (req) => {
    if (!req.path.startsWith(P)) return { status: 404, json: { errors: ['Not found'] } };
    const op = req.path.slice(P.length);
    if (op === '/ticker') return { json: { high: '91000', low: '89000', volume: '12.5', bid: '90150', ask: '90250', midpoint: '90200', vwap: '90080', at: at(9, 5), price: '90200', open: '89500', variation: '0.78', currency: 'EUR', trade_id: 't-3', size: '0.01' } };
    if (op === '/depth') return { json: { bids: [{ timestamp: at(9, 1), amount: '0.5', price: '90150', currency: 'EUR' }, { timestamp: at(8, 50), amount: '1.2', price: '90000', currency: 'EUR' }], asks: [{ timestamp: at(9, 2), amount: '0.3', price: '90250', currency: 'EUR' }] } };
    if (op === '/trades') {
      const since = Number(req.query.get('since') || 0);
      return { json: trades.filter((t) => t.created_at_int >= since).sort((a, b) => a.created_at_int - b.created_at_int) };
    }
    return { status: 404, json: { errors: ['Not found'] } };
  };
  return { handler, advance: () => { trades.push(trade(4, 10, 0, 90300)); } };
};

module.exports = { createPaymiumApi, ORIGIN };
