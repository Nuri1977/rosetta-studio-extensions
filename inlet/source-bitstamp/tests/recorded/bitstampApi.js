'use strict';
// Recorded Bitstamp API v2 for the tests, written by hand in the shape of its
// documentation (www.bitstamp.net/api); NOT captured from the real API.
// Every value in it is made up.
//
// Public calls need no key. Lists come as bare JSON arrays with numbers as
// text. /ohlc/{pair}/ takes step (seconds), limit (at most 1000) and start
// (seconds) and answers { data: { pair, ohlc: [{ timestamp, open, high, low,
// close, volume }] } }; an unknown pair answers 404.

const ORIGIN = 'https://www.bitstamp.net';
const PAIRS = { btcusd: 'BTC/USD', ethusd: 'ETH/USD' };

const createBitstampApi = () => {
  let days = 3;
  let calls = 0;
  const handler = (req) => {
    const q = req.query;
    calls += 1;
    if (calls === 3) return { status: 429, json: { status: 'error', reason: 'Rate limit exceeded' } };
    if (req.path === '/api/v2/trading-pairs-info/') return { json: [{ name: 'BTC/USD', url_symbol: 'btcusd', base_decimals: 8, counter_decimals: 0, instant_order_counter_decimals: 2, minimum_order: '10 USD', trading: 'Enabled', instant_and_market_orders: 'Enabled', description: 'Bitcoin / U.S. dollar', market_type: 'SPOT' }, { name: 'ETH/USD', url_symbol: 'ethusd', base_decimals: 8, counter_decimals: 1, instant_order_counter_decimals: 2, minimum_order: '10 USD', trading: 'Enabled', instant_and_market_orders: 'Enabled', description: 'Ether / U.S. dollar', market_type: 'SPOT' }] };
    if (req.path === '/api/v2/currencies/') return { json: [{ name: 'Bitcoin', currency: 'BTC', type: 'crypto', symbol: '₿', decimals: 8, logo: 'https://example.com/btc.svg', available_supply: '19800000.00000000', deposit: 'Enabled', withdrawal: 'Enabled', networks: [{ network: 'bitcoin', deposit: 'Enabled', withdrawal: 'Enabled', withdrawal_minimum_amount: '0.0002' }] }, { name: 'U.S. dollar', currency: 'USD', type: 'fiat', symbol: '$', decimals: 2, logo: null, available_supply: null, deposit: 'Enabled', withdrawal: 'Enabled', networks: [] }, { name: 'Ether', currency: 'ETH', type: 'crypto', symbol: 'Ξ', decimals: 8, logo: null, available_supply: '120000000', deposit: 'Enabled', withdrawal: 'Disabled', networks: [] }] };
    if (req.path === '/api/v2/ticker/') return { json: [{ timestamp: '1766916000', open: '95500', high: '96500', low: '94000', last: '96000', volume: '1500.12345678', vwap: '95800', bid: '95990', ask: '96010', side: '0', open_24: '95100', percent_change_24: '0.95', pair: 'BTC/USD', market_type: 'SPOT' }, { timestamp: '1766916000', open: '3350', high: '3450', low: '3300', last: '3400.5', volume: '25000.5', vwap: '3390', bid: '3400.1', ask: '3400.9', side: '1', open_24: '3380', percent_change_24: '0.61', pair: 'ETH/USD', market_type: 'SPOT' }] };
    const m = req.path.match(/^\/api\/v2\/ohlc\/([a-z]+)\/$/);
    if (m) {
      if (!PAIRS[m[1]]) return { status: 404, json: { message: 'Not found' } };
      const start = Number(q.get('start') || 0); const limit = Number(q.get('limit'));
      if (q.get('step') !== '86400' || !(limit >= 1 && limit <= 1000)) return { status: 400, json: { status: 'error', reason: 'Invalid step or limit', code: 'API0002' } };
      const rows = Array.from({ length: days }, (_, k) => { const t = Date.UTC(2026, 11, 20 + k) / 1000; const b = (m[1] === 'btcusd' ? 95000 : 3300) + k * 10; return { timestamp: String(t), open: String(b), high: String(b + 50), low: String(b - 50), close: String(b + 5), volume: '321.5' }; }).filter((r) => Number(r.timestamp) >= start).slice(0, limit);
      return { json: { data: { pair: PAIRS[m[1]], ohlc: rows } } };
    }
    return { status: 404, json: { message: 'Not found' } };
  };
  return { handler, advance: () => { days = 5; } };
};

module.exports = { createBitstampApi, ORIGIN };
