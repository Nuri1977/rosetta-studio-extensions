'use strict';
// Recorded CoinW public spot API for the tests, written by hand in the shape of
// the documented API (www.coinw.com/api-doc: GET /api/v1/public with command
// returnSymbol, returnCurrencies, returnTicker and returnTradeHistory, answers
// as { code: '200', data, msg }, ticker and currency answers keyed by name,
// trade times as text in Beijing time); NOT captured from the real service.
// The prices are made up.

const ORIGIN = 'https://api.coinw.com';
const ok = (data) => ({ json: { code: '200', data, msg: 'SUCCESS' } });

const createCoinwApi = () => {
  const trades = { BTC_USDT: [{ id: 90002, type: 'buy', price: '95000.5', amount: '0.01', total: '950.005', time: '2026-12-27 17:01:00' }, { id: 90001, type: 'sell', price: '95000', amount: '0.02', total: '1900', time: '2026-12-27 17:00:00' }], ETH_USDT: [{ id: 50001, type: 'sell', price: '3400', amount: '1.5', total: '5100', time: '2026-12-27 16:59:00' }] };
  const handler = (req) => {
    if (req.path !== '/api/v1/public') return { status: 404, json: { code: '404', msg: 'Not found' } };
    const c = req.query.get('command');
    if (c === 'returnSymbol') return ok([{ currencyPair: 'BTC_USDT', currencyBase: 'BTC', currencyQuote: 'USDT', maxBuyCount: '1000', minBuyCount: '0.0001', pricePrecision: 2, countPrecision: 4, minBuyAmount: '5', maxBuyAmount: '1000000', minBuyPrice: '0.01', maxBuyPrice: '1000000', state: 1 }, { currencyPair: 'ETH_USDT', currencyBase: 'ETH', currencyQuote: 'USDT', maxBuyCount: '10000', minBuyCount: '0.001', pricePrecision: 2, countPrecision: 3, minBuyAmount: '5', maxBuyAmount: '1000000', minBuyPrice: '0.01', maxBuyPrice: '100000', state: 1 }]);
    if (c === 'returnCurrencies') return ok({ BTC: { id: 50, maxQty: '100', minQty: '0.001', recharge: '1', withDraw: '1', txFee: '0.0005', symbol: 'BTC' }, USDT: { id: 1, maxQty: '1000000', minQty: '10', recharge: '1', withDraw: '0', txFee: '1', symbol: 'USDT' } });
    if (c === 'returnTicker') return ok({ BTC_USDT: { id: 78, last: '95010', lowestAsk: '95011', highestBid: '95009', percentChange: '1.25', isFrozen: '0', high24hr: '95500', low24hr: '93800', baseVolume: '1200.5' } });
    if (c === 'returnTradeHistory') { const t = trades[req.query.get('symbol')]; return t ? ok(t) : { json: { code: '9002', msg: 'symbol not exist' } }; }
    return { json: { code: '9001', msg: 'command not exist' } };
  };
  return { handler, advance: () => { trades.BTC_USDT.unshift({ id: 90003, type: 'buy', price: '95100', amount: '0.03', total: '2853', time: '2026-12-27 17:05:00' }); } };
};

module.exports = { createCoinwApi, ORIGIN };
