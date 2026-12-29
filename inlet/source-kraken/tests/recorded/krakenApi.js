'use strict';
// Recorded Kraken public REST API for the tests, written by hand in the shape
// of its documentation (docs.kraken.com/api); NOT captured from the real API.
// Every value in it is made up.
//
// Public calls need no key. Every answer is HTTP 200 { error: [], result };
// a refused call has strings in error (such as "EQuery:Unknown asset pair").
// Assets, AssetPairs and Ticker key their result by name; OHLC answers
// { result: { <pair>: [[time, open, high, low, close, vwap, volume, count]],
// last } } and takes pair, interval (minutes) and since (seconds, exclusive).

const ORIGIN = 'https://api.kraken.com';
const NAMES = { XBTUSD: 'XXBTZUSD', ETHUSD: 'XETHZUSD' };

const createKrakenApi = () => {
  let days = 3;
  let calls = 0;
  const ok = (result) => ({ json: { error: [], result } });
  const bad = (e) => ({ json: { error: [e] } });
  const handler = (req) => {
    const q = req.query;
    calls += 1;
    if (calls === 4) return { status: 429, json: { error: ['EGeneral:Too many requests'] } };
    if (req.path === '/0/public/SystemStatus') return ok({ status: 'online', timestamp: '2026-12-28T10:00:00Z' });
    if (req.path === '/0/public/Assets') return ok({ XXBT: { aclass: 'currency', altname: 'XBT', decimals: 10, display_decimals: 5, collateral_value: 1, status: 'enabled' }, XETH: { aclass: 'currency', altname: 'ETH', decimals: 10, display_decimals: 5, collateral_value: 1, status: 'enabled' }, ZUSD: { aclass: 'currency', altname: 'USD', decimals: 4, display_decimals: 2, status: 'enabled' } });
    const pair = (alt, ws, base) => ({ altname: alt, wsname: ws, aclass_base: 'currency', base, aclass_quote: 'currency', quote: 'ZUSD', lot: 'unit', cost_decimals: 5, pair_decimals: 1, lot_decimals: 8, lot_multiplier: 1, leverage_buy: [2, 3], leverage_sell: [2, 3], fees: [[0, 0.4], [10000, 0.35]], fees_maker: [[0, 0.25]], fee_volume_currency: 'ZUSD', margin_call: 80, margin_stop: 40, ordermin: '0.0001', costmin: '0.5', tick_size: '0.1', status: 'online' });
    if (req.path === '/0/public/AssetPairs') return ok({ XXBTZUSD: pair('XBTUSD', 'XBT/USD', 'XXBT'), XETHZUSD: pair('ETHUSD', 'ETH/USD', 'XETH') });
    if (req.path === '/0/public/Ticker') {
      const want = (q.get('pair') || 'XBTUSD,ETHUSD').split(',');
      if (want.some((p) => !NAMES[p])) return bad('EQuery:Unknown asset pair');
      return ok(Object.fromEntries(want.map((p, i) => [NAMES[p], { a: [String(96000 - i * 92000), '1', '1.000'], b: [String(95990 - i * 92000), '2', '2.000'], c: [String(95995 - i * 92000), '0.0100'], v: ['1200.5', '3400.25'], p: ['95900.1', '95800.2'], t: [15000, 42000], l: ['95000.0', '94000.0'], h: ['96500.0', '97000.0'], o: '95500.0' }])));
    }
    if (req.path === '/0/public/OHLC') {
      const p = q.get('pair'); const since = Number(q.get('since'));
      if (!NAMES[p]) return bad('EQuery:Unknown asset pair');
      if (q.get('interval') !== '1440' || !(since > 0)) return bad('EGeneral:Invalid arguments');
      const rows = Array.from({ length: days }, (_, k) => { const t = Date.UTC(2026, 11, 20 + k) / 1000; const b = (p === 'XBTUSD' ? 95000 : 3300) + k * 10; return [t, String(b), String(b + 50), String(b - 50), String(b + 5), String(b + 1), '123.456', 500 + k]; }).filter((r) => r[0] > since);
      return ok({ [NAMES[p]]: rows, last: rows.length ? rows[rows.length - 1][0] : since });
    }
    return bad('EGeneral:Unknown method');
  };
  return { handler, advance: () => { days = 5; } };
};

module.exports = { createKrakenApi, ORIGIN };
