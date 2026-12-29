'use strict';
// Recorded bitbank public API for the tests, written by hand in the shape of
// the documented API (github.com/bitbankinc/bitbank-api-docs, public-api.md:
// /tickers, /{pair}/transactions, /{pair}/candlestick/1day/{YYYY}, and
// api.bitbank.cc/v1/spot/pairs); NOT captured from the real service. The
// prices are made up.

const ORIGIN = 'https://public.bitbank.cc';
const API = 'https://api.bitbank.cc';
const ok = (data) => ({ json: { success: 1, data } });

const createBitbankApi = () => {
  const tx = { btc_jpy: [{ transaction_id: 1001, side: 'buy', price: '15000000', amount: '0.01', executed_at: 1798336000000 }, { transaction_id: 1002, side: 'sell', price: '15001000', amount: '0.02', executed_at: 1798336060000 }], eth_jpy: [{ transaction_id: 2001, side: 'buy', price: '520000', amount: '0.5', executed_at: 1798336030000 }] };
  const days = [[1798156800000, '14800000', '15100000', '14700000', '15000000', '120.5'], [1798243200000, '15000000', '15200000', '14900000', '15050000', '98.1']];
  const handler = (req) => {
    if (req.path === '/tickers') return ok([{ pair: 'btc_jpy', sell: '15001000', buy: '15000000', high: '15200000', low: '14900000', open: '15000000', last: '15000500', vol: '98.1', timestamp: 1798336100000 }]);
    let m = req.path.match(/^\/([a-z0-9_]+)\/transactions$/);
    if (m) return tx[m[1]] ? ok({ transactions: [...tx[m[1]]].reverse() }) : { status: 404, json: { success: 0, data: { code: 10000 } } };
    m = req.path.match(/^\/([a-z0-9_]+)\/candlestick\/1day\/(\d{4})$/);
    if (m) return tx[m[1]] ? ok({ candlestick: [{ type: '1day', ohlcv: days.map(([t, o, h, l, c, v]) => [o, h, l, c, v, t]) }], timestamp: 1798336100000 }) : { status: 404, json: { success: 0, data: { code: 10000 } } };
    return { status: 404, json: { success: 0, data: { code: 10000 } } };
  };
  const pairsApi = (req) => (req.path === '/v1/spot/pairs' ? ok({ pairs: [{ name: 'btc_jpy', base_asset: 'btc', quote_asset: 'jpy', maker_fee_rate_quote: '-0.0002', taker_fee_rate_quote: '0.0012', unit_amount: '0.0001', limit_max_amount: '1000', market_max_amount: '10', price_digits: 0, amount_digits: 4, is_enabled: true, stop_order: false, is_suspended: false }] }) : { status: 404, json: { success: 0, data: { code: 10000 } } });
  return { handler, pairsApi, advance: () => { tx.btc_jpy.push({ transaction_id: 1003, side: 'buy', price: '15002000', amount: '0.03', executed_at: 1798422400000 }); days.push([1798329600000, '15050000', '15300000', '15000000', '15200000', '77.7']); } };
};

module.exports = { createBitbankApi, ORIGIN, API };
