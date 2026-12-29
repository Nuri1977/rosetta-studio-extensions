'use strict';
// Recorded BitoPro public API for the tests, written by hand in the shape of
// the documented API (github.com/bitoex/bitopro-offical-api-docs: /v3/provisioning/
// currencies, /v3/provisioning/trading-pairs, /v3/tickers, /v3/trades/:pair (the
// latest trades, times in seconds) and /v3/trading-history/:pair (candles from
// and to in seconds, times in milliseconds)); NOT captured from the real
// service. The prices are made up.

const ORIGIN = 'https://api.bitopro.com';
const T0 = Date.UTC(2026, 11, 20, 10) / 1000;
const DAY = 86400000;

const createBitoproApi = () => {
  const trades = { btc_twd: [], eth_twd: [] };
  const add = (p, ts, price, buyer) => { trades[p].unshift({ timestamp: ts, price: String(price), amount: '0.01', isBuyer: buyer }); };
  for (let i = 0; i < 3; i += 1) add('btc_twd', T0 + i * 60, 3000000 + i, i % 2 === 0);
  add('eth_twd', T0 + 3600, 110000, true);
  const candles = { btc_twd: [], eth_twd: [] };
  for (let d = 15; d <= 27; d += 1) candles.btc_twd.push({ timestamp: Date.UTC(2026, 11, d), open: '2990000', high: '3050000', low: '2950000', close: String(3000000 + d), volume: '12.5' });
  candles.eth_twd.push({ timestamp: Date.UTC(2026, 11, 27), open: '109000', high: '111000', low: '108000', close: '110000', volume: '300' });
  const handler = (req) => {
    if (req.path === '/v3/provisioning/currencies') return { json: { data: [{ currency: 'btc', withdrawFee: '0.0005', minWithdraw: '0.001', maxWithdraw: '10', maxDailyWithdraw: '30', withdraw: true, deposit: true, depositConfirmation: '2' }, { currency: 'twd', withdrawFee: '15', minWithdraw: '100', maxWithdraw: '2000000', maxDailyWithdraw: '2000000', withdraw: true, deposit: true, depositConfirmation: '0' }] } };
    if (req.path === '/v3/provisioning/trading-pairs') return { json: { data: [{ pair: 'btc_twd', base: 'btc', quote: 'twd', basePrecision: '8', quotePrecision: '0', minLimitBaseAmount: '0.0001', maxLimitBaseAmount: '1000', minMarketBuyQuoteAmount: '250', orderOpenLimit: '200', maintain: false, orderBookQuotePrecision: '0', orderBookQuoteScaleLevel: '5', amountPrecision: '8' }] } };
    if (req.path === '/v3/tickers') return { json: { data: [{ pair: 'btc_twd', lastPrice: '3000002', isBuyer: true, priceChange24hr: '0.4', volume24hr: '25.3', high24hr: '3050000', low24hr: '2950000' }, { pair: 'eth_twd', lastPrice: '110000', isBuyer: false, priceChange24hr: '-0.8', volume24hr: '400', high24hr: '112000', low24hr: '108000' }] } };
    let m = req.path.match(/^\/v3\/trades\/([a-z0-9_]+)$/);
    if (m) return trades[m[1]] ? { json: { data: trades[m[1]] } } : { status: 400, json: { error: 'pair not found' } };
    m = req.path.match(/^\/v3\/trading-history\/([a-z0-9_]+)$/);
    if (m) {
      if (!candles[m[1]]) return { status: 400, json: { error: 'pair not found' } };
      const from = Number(req.query.get('from')) * 1000; const to = Number(req.query.get('to')) * 1000;
      if (req.query.get('resolution') !== '1d' || !from || !to) return { status: 400, json: { error: 'resolution, from and to are required' } };
      return { json: { data: candles[m[1]].filter((c) => c.timestamp >= from && c.timestamp <= to + DAY) } };
    }
    return { status: 404, json: { error: 'Not found' } };
  };
  return { handler, advance: () => { add('btc_twd', T0 + 86400, 3010000, false); candles.btc_twd.push({ timestamp: Date.UTC(2026, 11, 28), open: '3000000', high: '3020000', low: '2990000', close: '3010000', volume: '5' }); } };
};

module.exports = { createBitoproApi, ORIGIN };
