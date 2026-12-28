'use strict';
// Recorded Luno API for the tests, written by hand in the shape of the
// documented API (luno.com/en/developers/api: exchange/1/markets,
// 1/tickers, 1/trades with since, 1/balance and exchange/1/candles with
// Basic sign-in by key id and secret); NOT captured from the real service.
// The prices in it are made up.

const ORIGIN = 'https://api.luno.com';
const P = '/api';
const DAY = 86400000;

const createLunoApi = () => {
  const now = Date.now();
  const trades = { XBTZAR: [{ sequence: 9001, timestamp: now - 3600000, price: '1820000.00', volume: '0.0012', is_buy: true }, { sequence: 9000, timestamp: now - 7200000, price: '1818500.00', volume: '0.0300', is_buy: false }] };
  const candles = [{ timestamp: Date.UTC(2026, 11, 20), open: '1800000', high: '1830000', low: '1790000', close: '1815000', volume: '12.5' }, { timestamp: Date.UTC(2026, 11, 21), open: '1815000', high: '1840000', low: '1805000', close: '1822000', volume: '10.1' }];
  const auth = `Basic ${Buffer.from('key-id:key-secret').toString('base64')}`;
  const handler = (req) => {
    const op = req.path.slice(P.length);
    const signed = req.headers.authorization === auth;
    if (op === '/exchange/1/markets') return { json: { markets: [{ market_id: 'XBTZAR', trading_status: 'ACTIVE', base_currency: 'XBT', counter_currency: 'ZAR', min_volume: '0.0005', max_volume: '100.0', volume_scale: 4, min_price: '100', max_price: '10000000', price_scale: 0, fee_scale: 8 }] } };
    if (op === '/1/tickers') return { json: { tickers: [{ pair: 'XBTZAR', timestamp: 1766400000000, bid: '1819000.00', ask: '1821000.00', last_trade: '1820000.00', rolling_24_hour_volume: '45.2', status: 'ACTIVE' }] } };
    if (op === '/1/trades') {
      const since = Number(req.query.get('since'));
      if (since < now - DAY) return { status: 400, json: { error: 'since is too far in the past', error_code: 'ErrInvalidArguments' } };
      const list = trades[req.query.get('pair')];
      if (!list) return { status: 400, json: { error: 'Invalid pair', error_code: 'ErrMarketUnavailable' } };
      return { json: { trades: list.filter((t) => t.timestamp > since) } };
    }
    if (!signed) return { status: 401, json: { error: 'Unauthorised', error_code: 'ErrUnauthorised' } };
    if (op === '/1/balance') return { json: { balance: [{ account_id: '1224', asset: 'XBT', balance: '0.15', reserved: '0.00', unconfirmed: '0.00' }, { account_id: '1225', asset: 'ZAR', balance: '2500.00', reserved: '100.00', unconfirmed: '0.00' }] } };
    if (op === '/exchange/1/candles') {
      if (req.query.get('duration') !== '86400') return { status: 400, json: { error: 'Bad duration' } };
      const since = Number(req.query.get('since'));
      return { json: { pair: req.query.get('pair'), candles: req.query.get('pair') === 'XBTZAR' ? candles.filter((c) => c.timestamp >= since) : [] } };
    }
    return { status: 404, json: { error: 'Not found' } };
  };
  return { handler, advance: () => { trades.XBTZAR.unshift({ sequence: 9002, timestamp: now - 60000, price: '1821000.00', volume: '0.0050', is_buy: true }); candles.push({ timestamp: Date.UTC(2026, 11, 22), open: '1822000', high: '1825000', low: '1810000', close: '1819000', volume: '8.4' }); } };
};

module.exports = { createLunoApi, ORIGIN };
