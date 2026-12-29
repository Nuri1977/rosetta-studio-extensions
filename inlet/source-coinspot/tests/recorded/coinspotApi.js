'use strict';
// Recorded CoinSpot API for the tests, written by hand in the shape of the
// documented public API v2 (coinspot.com.au/v2/api: pubapi/v2/latest with
// prices keyed by coin, and orders/completed/{coin} with buyorders and
// sellorders); NOT captured from the real service. The prices are made up.

const ORIGIN = 'https://www.coinspot.com.au';
const P = '/pubapi/v2';

const createCoinspotApi = () => {
  const sells = [{ amount: 0.001, rate: 145000.0, total: 145.0, coin: 'BTC', market: 'BTC/AUD', solddate: 1766829600000 }];
  const buys = [{ amount: 0.0025, rate: 145010.0, total: 362.53, coin: 'BTC', market: 'BTC/AUD', solddate: 1766829660000 }];
  const handler = (req) => {
    const op = req.path.slice(P.length);
    if (op === '/latest') return { json: { status: 'ok', message: 'ok', prices: { btc: { bid: '145000', ask: '145020', last: '145010' }, eth: { bid: '5190', ask: '5195', last: '5192.5' } } } };
    const m = /^\/orders\/completed\/([A-Z0-9]+)$/.exec(op);
    if (m) {
      if (m[1] !== 'BTC') return { status: 400, json: { status: 'error', message: 'Invalid coin type' } };
      return { json: { status: 'ok', message: 'ok', buyorders: buys, sellorders: sells } };
    }
    return { status: 404, json: { status: 'error', message: 'Not found' } };
  };
  return { handler, advance: () => { sells.unshift({ amount: 0.0005, rate: 145030.0, total: 72.52, coin: 'BTC', market: 'BTC/AUD', solddate: 1766829720000 }); } };
};

module.exports = { createCoinspotApi, ORIGIN };
