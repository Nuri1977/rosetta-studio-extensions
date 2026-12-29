'use strict';
// Recorded Coinmate API for the tests, written by hand in the shape of the
// documented public API (coinmate.docs.apiary.io: tradingPairs, tickerAll
// keyed by pair, and transactions?currencyPair=&minutesIntoHistory=); NOT
// captured from the real service. The prices are made up.

const ORIGIN = 'https://coinmate.io';
const ok = (data) => ({ json: { error: false, errorMessage: null, data } });

const createCoinmateApi = () => {
  const tx = [
    { timestamp: 1766829660000, transactionId: '8800002', price: 90510.0, amount: 0.0025, currencyPair: 'BTC_EUR', tradeType: 'BUY' },
    { timestamp: 1766829600000, transactionId: '8800001', price: 90500.0, amount: 0.001, currencyPair: 'BTC_EUR', tradeType: 'SELL' },
  ];
  const handler = (req) => {
    if (req.path === '/api/tradingPairs') return ok([{ name: 'BTC_EUR', firstCurrency: 'BTC', secondCurrency: 'EUR', priceDecimals: 2, lotDecimals: 8, minAmount: 0.0002, tradesWebSocketChannelId: 'trades-BTC_EUR' }, { name: 'BTC_CZK', firstCurrency: 'BTC', secondCurrency: 'CZK', priceDecimals: 0, lotDecimals: 8, minAmount: 0.0002, tradesWebSocketChannelId: 'trades-BTC_CZK' }]);
    if (req.path === '/api/tickerAll') return ok({ BTC_EUR: { last: 90510.0, high: 91000.0, low: 89000.0, amount: 40.1, bid: 90509.0, ask: 90511.0, change: 0.89, open: 89710.0, timestamp: 1766829700 }, BTC_CZK: { last: 2270000, high: 2290000, low: 2230000, amount: 12.3, bid: 2269900, ask: 2270100, change: 0.7, open: 2254000, timestamp: 1766829700 } });
    if (req.path === '/api/transactions') {
      if (req.query.get('currencyPair') !== 'BTC_EUR') return { json: { error: true, errorMessage: 'Invalid currency pair', data: null } };
      return ok(tx);
    }
    return { status: 404, json: { error: true, errorMessage: 'Not found', data: null } };
  };
  return { handler, advance: () => { tx.unshift({ timestamp: 1766829720000, transactionId: '8800003', price: 90520.0, amount: 0.0005, currencyPair: 'BTC_EUR', tradeType: 'BUY' }); } };
};

module.exports = { createCoinmateApi, ORIGIN };
