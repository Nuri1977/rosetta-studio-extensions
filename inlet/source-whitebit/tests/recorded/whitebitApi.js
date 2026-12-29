'use strict';
// Recorded WhiteBIT API for the tests, written by hand in the shape of the
// documented public API v4 (docs.whitebit.com: api/v4/public/time, markets,
// assets and ticker keyed by asset or market, and trades/{market} with the
// last trades); NOT captured from the real service. The prices are made up.

const ORIGIN = 'https://whitebit.com';
const P = '/api/v4/public';

const createWhitebitApi = () => {
  const trades = [
    { tradeID: 158056419, price: '95000.10', quote_volume: '950.00', base_volume: '0.01', trade_timestamp: 1766826000, type: 'buy' },
    { tradeID: 158056418, price: '94999.00', quote_volume: '1899.98', base_volume: '0.02', trade_timestamp: 1766825940, type: 'sell' },
  ];
  const handler = (req) => {
    const op = req.path.slice(P.length);
    if (op === '/time') return { json: { time: 1766826100 } };
    if (op === '/markets') return { json: [{ name: 'BTC_USDT', stock: 'BTC', money: 'USDT', stockPrec: '6', moneyPrec: '2', feePrec: '4', makerFee: '0.001', takerFee: '0.001', minAmount: '0.0001', minTotal: '5', maxTotal: '10000000', tradesEnabled: true, isCollateral: true, type: 'spot' }] };
    if (op === '/assets') return { json: { BTC: { name: 'Bitcoin', unified_cryptoasset_id: 1, can_withdraw: true, can_deposit: true, min_withdraw: '0.0003', max_withdraw: '0', maker_fee: '0.1', taker_fee: '0.1', min_deposit: '0.0001', max_deposit: '0', networks: { deposits: ['BTC'], withdraws: ['BTC'], default: 'BTC' } }, USDT: { name: 'Tether US', unified_cryptoasset_id: 825, can_withdraw: true, can_deposit: true, min_withdraw: '5', max_withdraw: '0', maker_fee: '0.1', taker_fee: '0.1', min_deposit: '1', max_deposit: '0', networks: { deposits: ['ERC20', 'TRC20'], withdraws: ['ERC20', 'TRC20'], default: 'ERC20' } } } };
    if (op === '/ticker') return { json: { BTC_USDT: { base_id: 1, quote_id: 825, last_price: '95000.1', quote_volume: '120000000', base_volume: '1264.5', isFrozen: false, change: '1.25' }, ETH_USDT: { base_id: 1027, quote_id: 825, last_price: '3400.5', quote_volume: '50000000', base_volume: '14700', isFrozen: false, change: '-0.4' } } };
    const m = /^\/trades\/([^/]+)$/.exec(op);
    if (m) {
      if (m[1] !== 'BTC_USDT') return { status: 422, json: { success: false, message: 'Market is not available', params: [] } };
      return { json: trades };
    }
    return { status: 404, json: { message: 'Not found' } };
  };
  return { handler, advance: () => { trades.unshift({ tradeID: 158056420, price: '95010.00', quote_volume: '475.05', base_volume: '0.005', trade_timestamp: 1766826060, type: 'buy' }); } };
};

module.exports = { createWhitebitApi, ORIGIN };
