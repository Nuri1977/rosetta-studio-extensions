'use strict';
// Recorded GMO Coin API for the tests, written by hand in the shape of the
// documented public API (api.coin.z.com/docs: public/v1/status, symbols,
// ticker, and trades?symbol=&page=&count= newest first with a pagination
// part); NOT captured from the real service. The prices are made up.

const ORIGIN = 'https://api.coin.z.com';
const P = '/public/v1';
const ok = (data) => ({ json: { status: 0, data, responsetime: '2026-12-27T10:01:40.000Z' } });

const createGmoCoinApi = () => {
  // newest first, as the API sends them; three of the first page reach back
  // before the start date, which ends the paging
  const trades = [
    { price: '14960000', side: 'BUY', size: '0.01', timestamp: '2026-12-27T10:02:00.000Z' },
    { price: '14955000', side: 'SELL', size: '0.02', timestamp: '2026-12-27T10:01:00.000Z' },
    { price: '14950000', side: 'BUY', size: '0.005', timestamp: '2026-12-27T10:00:00.000Z' },
    { price: '14800000', side: 'SELL', size: '0.1', timestamp: '2026-11-20T08:00:00.000Z' },
  ];
  const handler = (req) => {
    const op = req.path.slice(P.length);
    if (op === '/status') return ok({ status: 'OPEN' });
    if (op === '/symbols') return ok([{ symbol: 'BTC', minOrderSize: '0.0001', maxOrderSize: '5', sizeStep: '0.0001', tickSize: '1', takerFee: '0.0005', makerFee: '-0.0001' }, { symbol: 'BTC_JPY', minOrderSize: '0.01', maxOrderSize: '5', sizeStep: '0.01', tickSize: '1', takerFee: '0', makerFee: '0' }]);
    if (op === '/ticker') return ok([{ ask: '14960100', bid: '14959900', high: '15000000', last: '14960000', low: '14750000', symbol: 'BTC', timestamp: '2026-12-27T10:02:10.000Z', volume: '210.5' }, { ask: '540100', bid: '539900', high: '545000', last: '540000', low: '532000', symbol: 'ETH', timestamp: '2026-12-27T10:02:10.000Z', volume: '3100' }]);
    if (op === '/trades') {
      if (req.query.get('symbol') !== 'BTC') return { json: { status: 5, messages: [{ message_code: 'ERR-5207', message_string: 'The symbol is invalid.' }], responsetime: '2026-12-27T10:01:40.000Z' } };
      const page = Number(req.query.get('page') || 1); const count = Number(req.query.get('count') || 100);
      return ok({ pagination: { currentPage: page, count }, list: trades.slice((page - 1) * count, page * count) });
    }
    return { status: 404, json: { status: 1, messages: [{ message_code: 'ERR-404', message_string: 'Not found' }] } };
  };
  return { handler, advance: () => { trades.unshift({ price: '14970000', side: 'SELL', size: '0.03', timestamp: '2026-12-27T10:05:00.000Z' }); } };
};

module.exports = { createGmoCoinApi, ORIGIN };
