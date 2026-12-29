'use strict';
// Recorded CoinJar Exchange API for the tests, written by hand in the shape
// of the documented public API (docs.exchange.coinjar.com: products on
// api.exchange.coinjar.com, and products/{id}/ticker, trades and candles on
// data.exchange.coinjar.com); NOT captured from the real service. The prices
// in it are made up.

const ORIGIN = 'https://api.exchange.coinjar.com';
const DATA_ORIGIN = 'https://data.exchange.coinjar.com';

const createCoinjarApi = () => {
  const trades = [
    { tid: 5501, price: '152000.00', size: '0.01000000', value: '1520.00', taker_side: 'buy', timestamp: '2026-12-27T09:00:00.000Z' },
    { tid: 5500, price: '151990.00', size: '0.02000000', value: '3039.80', taker_side: 'sell', timestamp: '2026-12-27T08:59:00.000Z' },
  ];
  const candles = [['2026-12-25T00:00:00Z', '150000.00', '151500.00', '149000.00', '151000.00', '12.5'], ['2026-12-26T00:00:00Z', '151000.00', '152500.00', '150500.00', '152000.00', '10.2']];
  const api = (req) => {
    if (req.path === '/products') return { json: [{ id: 'BTCAUD', name: 'BTC/AUD', base_currency: { iso_code: 'BTC', name: 'Bitcoin', subunit_to_unit: 100000000 }, counter_currency: { iso_code: 'AUD', name: 'Australian Dollar', subunit_to_unit: 100 }, tick_size: '0.01', price_decimals: 2, size_decimals: 8, trading_state: 'open' }, { id: 'ETHAUD', name: 'ETH/AUD', base_currency: { iso_code: 'ETH', name: 'Ethereum', subunit_to_unit: 100000000 }, counter_currency: { iso_code: 'AUD', name: 'Australian Dollar', subunit_to_unit: 100 }, tick_size: '0.01', price_decimals: 2, size_decimals: 8, trading_state: 'open' }] };
    return { status: 404, json: { error: 'Not found' } };
  };
  const data = (req) => {
    const m = /^\/products\/([^/]+)\/(ticker|trades|candles)$/.exec(req.path);
    if (!m) return { status: 404, json: { error: 'Not found' } };
    if (m[1] !== 'BTCAUD') return { status: 404, json: { error: 'Product not found' } };
    if (m[2] === 'ticker') return { json: { volume_24h: '45.5', volume: '30.1', transition_time: '2026-12-28T00:00:00Z', status: 'continuous', session: 2201, prior_close_price: '151500.00', last: '152000.00', current_time: '2026-12-27T09:00:05.123Z', bid: '151995.00', ask: '152005.00' } };
    if (m[2] === 'trades') return { json: trades };
    if (req.query.get('interval') !== '1day') return { status: 400, json: { error: 'interval is not valid' } };
    return { json: candles };
  };
  return { origins: { [ORIGIN]: api, [DATA_ORIGIN]: data }, handler: data, advance: () => { trades.unshift({ tid: 5502, price: '152100.00', size: '0.10000000', value: '15210.00', taker_side: 'buy', timestamp: '2026-12-27T09:05:00.000Z' }); candles.push(['2026-12-27T00:00:00Z', '152000.00', '152300.00', '151800.00', '152100.00', '4.4']); } };
};

module.exports = { createCoinjarApi, ORIGIN, DATA_ORIGIN };
