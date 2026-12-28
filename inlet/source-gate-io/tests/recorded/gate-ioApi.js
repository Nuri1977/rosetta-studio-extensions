'use strict';
// Recorded Gate answers for the tests, written by hand in the shape of the
// Gate API v4 documentation (gate.com/docs/developers/apiv4); NOT captured
// from the real service. Every price in it is made up.
//
// /spot/currency_pairs/{pair} is one pair; /spot/tickers?currency_pair= is a
// list of one ticker; /spot/candlesticks takes currency_pair, interval, from
// and to (seconds), at most 1000 points, and gives lists of texts [t, quote
// volume, close, high, low, open, base volume, closed]. A bad pair is a 400
// { label, message }.

const ORIGIN = 'https://api.gateio.ws';
const DAY = 86400;

const createGateApi = (today) => {
  const PAIRS = { BTC_USDT: 95000, ETH_USDT: 3400 };
  let last = today; // seconds of the last candle
  const bad = (p) => ({ status: 400, json: { label: 'INVALID_CURRENCY_PAIR', message: `Invalid currency pair ${p}` } });
  const handler = (req) => {
    const m = /^\/api\/v4\/spot\/currency_pairs\/(.+)$/.exec(req.path);
    if (m) {
      const [base, quote] = m[1].split('_');
      return PAIRS[m[1]] ? { json: { id: m[1], base, base_name: base === 'BTC' ? 'Bitcoin' : 'Ethereum', quote, quote_name: 'Tether', fee: '0.2', min_base_amount: '0.0001', min_quote_amount: '3', max_base_amount: '', max_quote_amount: '5000000', amount_precision: 6, precision: 2, trade_status: 'tradable', sell_start: 1516378650, buy_start: 1516378650, type: 'normal' } } : bad(m[1]);
    }
    const pair = req.query.get('currency_pair');
    if (!PAIRS[pair]) return bad(pair);
    const p = PAIRS[pair];
    if (req.path === '/api/v4/spot/tickers') return { json: [{ currency_pair: pair, last: String(p), lowest_ask: String(p + 1), highest_bid: String(p - 1), change_percentage: '-1.25', base_volume: '1234.5', quote_volume: String(1234.5 * p), high_24h: String(p * 1.02), low_24h: String(p * 0.97) }] };
    if (req.path !== '/api/v4/spot/candlesticks') return { status: 404, json: { label: 'NOT_FOUND', message: 'Not found' } };
    if (req.query.get('interval') !== '1d') return { status: 400, json: { label: 'INVALID_PARAM_VALUE', message: 'test expects interval 1d' } };
    const from = Number(req.query.get('from')); const to = Number(req.query.get('to'));
    if ((to - from) / DAY > 1000) return { status: 400, json: { label: 'INVALID_PARAM_VALUE', message: 'Candlestick too long ago. Maximum 1000 points ago are allowed' } };
    const out = [];
    for (let t = Math.ceil(from / DAY) * DAY; t <= Math.min(to, last); t += DAY) {
      const o = p + ((t / DAY) % 50); out.push([String(t), String(o * 100), String(o + 5), String(o + 20), String(o - 20), String(o), '100', String(t < last)]);
    }
    return { json: out };
  };
  const advance = () => { last += 2 * DAY; };
  return { handler, advance };
};

module.exports = { createGateApi, ORIGIN };
