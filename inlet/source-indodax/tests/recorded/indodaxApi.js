'use strict';
// Recorded Indodax public API for the tests, written by hand in the shape of
// the documented API (github.com/btcid/indodax-official-api-docs: server_time,
// pairs, ticker_all, price_increments and {pair}/trades); NOT captured from
// the real service. The prices in it are made up.

const ORIGIN = 'https://indodax.com';
const P = '/api';

const createIndodaxApi = () => {
  const trades = { btc_idr: [{ date: '1766400300', price: '1650000000', amount: '0.0010', tid: '50002', type: 'buy' }, { date: '1766400200', price: '1649000000', amount: '0.0200', tid: '50001', type: 'sell' }] };
  const handler = (req) => {
    const op = req.path.slice(P.length);
    if (op === '/server_time') return { json: { timezone: 'UTC', server_time: 1766400400000 } };
    if (op === '/pairs') return { json: [{ id: 'btcidr', symbol: 'BTCIDR', base_currency: 'idr', traded_currency: 'btc', traded_currency_unit: 'BTC', description: 'BTC/IDR', ticker_id: 'btc_idr', volume_precision: 0, price_precision: 1000, price_round: 8, pricescale: 1000, trade_min_base_currency: 10000, trade_min_traded_currency: 0.0001, has_memo: false, memo_name: false, trade_fee_percent: 0.3, url_logo: 'https://indodax.com/v2/logo/svg/color/btc.svg', is_maintenance: 0, is_market_suspended: 0 }, { id: 'ethidr', symbol: 'ETHIDR', base_currency: 'idr', traded_currency: 'eth', traded_currency_unit: 'ETH', description: 'ETH/IDR', ticker_id: 'eth_idr', volume_precision: 0, price_precision: 1000, price_round: 8, pricescale: 1000, trade_min_base_currency: 10000, trade_min_traded_currency: 0.001, has_memo: false, memo_name: false, trade_fee_percent: 0.3, url_logo: 'https://indodax.com/v2/logo/svg/color/eth.svg', is_maintenance: 0, is_market_suspended: 0 }] };
    if (op === '/ticker_all') return { json: { tickers: { btc_idr: { high: '1660000000', low: '1630000000', vol_btc: '12.5', vol_idr: '20600000000', last: '1650000000', buy: '1649500000', sell: '1650500000', server_time: 1766400400 }, eth_idr: { high: '62000000', low: '60000000', vol_eth: '300.1', vol_idr: '18300000000', last: '61000000', buy: '60990000', sell: '61010000', server_time: 1766400400 } } } };
    if (op === '/price_increments') return { json: { increments: { btc_idr: '1000', eth_idr: '1000' } } };
    const m = op.match(/^\/([a-z0-9]+_[a-z]+)\/trades$/);
    if (m) return trades[m[1]] ? { json: trades[m[1]] } : { json: { error: 'invalid_pair', error_description: 'Invalid Pair' } };
    return { status: 404, json: { error: 'not_found', error_description: 'Not Found' } };
  };
  return { handler, advance: () => { trades.btc_idr.unshift({ date: '1766400500', price: '1651000000', amount: '0.0050', tid: '50003', type: 'buy' }); } };
};

module.exports = { createIndodaxApi, ORIGIN };
