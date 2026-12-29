'use strict';
// Recorded CryptoMKT API for the tests, written by hand in the shape of the
// documented public API v3 (api.exchange.cryptomkt.com: public/currency, symbol and
// ticker keyed by code, ticker/{symbol}, and trades/{symbol} with sort, by,
// from, limit and offset); NOT captured from the real service. The prices are
// made up.

const ORIGIN = 'https://api.exchange.cryptomkt.com';
const P = '/api/3/public';

const createCryptomktApi = () => {
  const trades = [
    { id: 3100001, price: '95000.00', qty: '0.0010', side: 'buy', timestamp: '2026-12-27T10:00:00.000Z' },
    { id: 3100002, price: '95010.10', qty: '0.0025', side: 'sell', timestamp: '2026-12-27T10:01:00.000Z' },
    { id: 3100003, price: '95005.00', qty: '0.0100', side: 'buy', timestamp: '2026-12-27T10:02:00.000Z' },
  ];
  const ticker = { BTCCLP: { ask: '95011', bid: '95010', last: '95010.1', low: '93500', high: '95500', open: '93800', volume: '1520.5', volume_quote: '144450000', timestamp: '2026-12-27T10:03:00.000Z' }, ETHCLP: { ask: '3400.6', bid: '3400.4', last: '3400.5', low: '3360', high: '3420', open: '3380', volume: '22000', volume_quote: '74811000', timestamp: '2026-12-27T10:03:00.000Z' } };
  const handler = (req) => {
    const op = req.path.slice(P.length);
    if (op === '/currency') return { json: { BTC: { full_name: 'Bitcoin', crypto: true, payin_enabled: true, payout_enabled: true, transfer_enabled: true, precision_transfer: '0.00000001', delisted: false, networks: [{ network: 'BTC', protocol: '', default: true, payin_enabled: true, payout_enabled: true, payout_fee: '0.0005' }] }, CLP: { full_name: 'Chilean peso', crypto: false, payin_enabled: true, payout_enabled: false, transfer_enabled: true, precision_transfer: '0.000001', delisted: false, networks: [] } } };
    if (op === '/symbol') return { json: { BTCCLP: { type: 'spot', base_currency: 'BTC', quote_currency: 'CLP', status: 'working', quantity_increment: '0.00001', tick_size: '0.01', take_rate: '0.0025', make_rate: '0.001', fee_currency: 'CLP', margin_trading: true, max_initial_leverage: '10.00' } } };
    if (op === '/ticker') return { json: ticker };
    if (op === '/ticker/BTCCLP') return { json: ticker.BTCCLP };
    const m = /^\/trades\/([A-Z0-9]+)$/.exec(op);
    if (m) {
      if (m[1] !== 'BTCCLP') return { status: 400, json: { error: { code: 2001, message: 'Symbol not found', description: 'Try get /api/3/public/symbol, to get list of all available symbols.' } } };
      const from = req.query.get('from') || '';
      const limit = Number(req.query.get('limit') || 100); const offset = Number(req.query.get('offset') || 0);
      return { json: trades.filter((t) => t.timestamp >= from).slice(offset, offset + limit) };
    }
    return { status: 404, json: { error: { code: 404, message: 'Not found' } } };
  };
  return { handler, advance: () => { trades.push({ id: 3100004, price: '95020.00', qty: '0.0005', side: 'sell', timestamp: '2026-12-27T10:05:00.000Z' }); } };
};

module.exports = { createCryptomktApi, ORIGIN };
