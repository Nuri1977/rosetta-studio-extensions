'use strict';
// Recorded BitMart public API for the tests, written by hand in the shape of
// the documented API (developer-pro.bitmart.com: /spot/v1/symbols/details,
// /spot/v1/currencies, /spot/quotation/v3/tickers, /spot/quotation/v3/trades,
// /spot/quotation/v3/lite-klines, with code 1000 for success); NOT captured
// from the real service. The prices are made up.

const ORIGIN = 'https://api-cloud.bitmart.com';
const ok = (data) => ({ json: { code: 1000, message: 'OK', trace: 'test', data } });
const T = Date.UTC(2026, 11, 27, 12);
const D = (d) => Date.UTC(2026, 11, d) / 1000;

const createBitmartApi = () => {
  const trades = { BTC_USDT: [['BTC_USDT', String(T), '95000.1', '0.01', 'buy'], ['BTC_USDT', String(T + 1000), '95001.0', '0.02', 'sell']], ETH_USDT: [['ETH_USDT', String(T + 500), '3400.5', '1.5', 'buy']] };
  const kl = [[String(D(20)), '94000', '95500', '93800', '95000', '12.5', '1187500'], [String(D(21)), '95000', '96000', '94900', '95200', '10.1', '961520']];
  const handler = (req) => {
    if (req.path === '/spot/v1/symbols/details') return ok({ symbols: [{ symbol: 'BTC_USDT', symbol_id: 53, base_currency: 'BTC', quote_currency: 'USDT', quote_increment: '0.00001', base_min_size: '0.000010', price_min_precision: 2, price_max_precision: 6, expiration: 'NA', min_buy_amount: '5.0', min_sell_amount: '5.0', trade_status: 'trading' }] });
    if (req.path === '/spot/v1/currencies') return ok({ currencies: [{ currency: 'BTC', name: 'Bitcoin', contract_address: null, network: 'BTC', withdraw_enabled: true, deposit_enabled: true, withdraw_minsize: '0.001', withdraw_minfee: '0.0005' }] });
    if (req.path === '/spot/quotation/v3/tickers') return ok([['BTC_USDT', '95001.0', '1000.5', '95000000', '94000', '96000', '93800', '0.0106', '95000.9', '0.5', '95001.1', '0.7', String(T + 2000)]]);
    const sym = req.query.get('symbol');
    if (req.path === '/spot/quotation/v3/trades') return trades[sym] ? ok([...trades[sym]].reverse()) : { json: { code: 51500, message: 'symbol not found', data: {} } };
    if (req.path === '/spot/quotation/v3/lite-klines') {
      const after = Number(req.query.get('after')); if (!trades[sym] || Number(req.query.get('step')) !== 1440 || !after) return { json: { code: 51000, message: 'Parameter error', data: {} } };
      return ok(kl.filter((k) => Number(k[0]) >= after));
    }
    return { status: 404, json: { code: 30000, message: 'Not found' } };
  };
  return { handler, advance: () => { trades.BTC_USDT.push(['BTC_USDT', String(T + 86400000), '95500.0', '0.03', 'buy']); kl.push([String(D(22)), '95200', '96100', '95000', '95600', '8.8', '841280']); } };
};

module.exports = { createBitmartApi, ORIGIN };
