'use strict';
// Recorded CEX.IO API for the tests, written by hand in the shape of the
// documented public API (cex.io/rest-api: currency_limits,
// tickers/{quote}/{quote}, and trade_history/{symbol1}/{symbol2}/); NOT
// captured from the real service. The prices are made up.

const ORIGIN = 'https://cex.io';

const createCexIoApi = () => {
  const trades = [
    { type: 'buy', date: '1766829660', amount: '0.00250000', price: '95010.1', tid: '50120002' },
    { type: 'sell', date: '1766829600', amount: '0.00100000', price: '95000.0', tid: '50120001' },
  ];
  const handler = (req) => {
    if (req.path === '/api/currency_limits') return { json: { e: 'currency_limits', ok: 'ok', data: { pairs: [{ symbol1: 'BTC', symbol2: 'USD', minLotSize: 0.0001, minLotSizeS2: 20, maxLotSize: 30, minPrice: '100', maxPrice: '150000' }, { symbol1: 'ETH', symbol2: 'USD', minLotSize: 0.01, minLotSizeS2: 20, maxLotSize: 1000, minPrice: '10', maxPrice: '10000' }] } } };
    if (req.path === '/api/tickers/USD/EUR') return { json: { e: 'tickers', ok: 'ok', data: [{ timestamp: '1766829700', pair: 'BTC:USD', low: '93500', high: '95500', last: '95010.1', volume: '120.5', volume30d: '4100.2', bid: 95010, ask: 95011, priceChange: '1210.1', priceChangePercentage: '1.29' }, { timestamp: '1766829700', pair: 'BTC:EUR', low: '89000', high: '91000', last: '90500', volume: '40.1', volume30d: '1300.5', bid: 90499, ask: 90501, priceChange: '800', priceChangePercentage: '0.89' }] } };
    if (req.path === '/api/trade_history/BTC/USD/') return { json: trades };
    if (/^\/api\/trade_history\//.test(req.path)) return { json: { error: 'Invalid Symbols Pair' } };
    return { status: 404, json: { error: 'Not found' } };
  };
  return { handler, advance: () => { trades.unshift({ type: 'buy', date: '1766829720', amount: '0.00050000', price: '95020.0', tid: '50120003' }); } };
};

module.exports = { createCexIoApi, ORIGIN };
