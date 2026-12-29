'use strict';
// Recorded OKX v5 public market data API for the tests, written by hand in
// the shape of its documentation (www.okx.com/docs-v5); NOT captured from the
// real API. Every value in it is made up.
//
// Public calls need no key. Every answer is { code, msg, data }, with code
// "0" when the call worked; an unknown instrument is HTTP 200 with code
// "51001". history-candles answers newest first with lists of text, and pages
// with after (older than, ms) and before (newer than, ms). Rate limits are
// HTTP 429 with code "50011".

const ORIGIN = 'https://www.okx.com';
const KNOWN = ['BTC-USDT', 'ETH-USDT'];

const createOkxApi = () => {
  let days = 3;
  let calls = 0;
  const ok = (data) => ({ json: { code: '0', msg: '', data } });
  const bad = () => ({ json: { code: '51001', msg: "Instrument ID doesn't exist.", data: [] } });
  const handler = (req) => {
    const q = req.query;
    calls += 1;
    if (calls === 4) return { status: 429, json: { code: '50011', msg: 'Too Many Requests', data: [] } };
    if (req.path === '/api/v5/market/ticker') return KNOWN.includes(q.get('instId')) ? ok([{ instId: q.get('instId'), last: '95000.1' }]) : bad();
    if (req.path === '/api/v5/public/instruments') {
      if (q.get('instType') !== 'SPOT') return { json: { code: '51000', msg: 'Parameter instType error', data: [] } };
      return ok(['BTC-USDT', 'ETH-USDT', 'SOL-USDT'].map((id, i) => ({ instId: id, instType: 'SPOT', baseCcy: id.split('-')[0], quoteCcy: 'USDT', state: 'live', tickSz: i ? '0.01' : '0.1', lotSz: '0.00000001', minSz: '0.00001', maxLmtSz: '9999999999', maxMktSz: '1000000', listTime: '1548133413000', uly: '', settleCcy: '', ctVal: '' })));
    }
    if (req.path === '/api/v5/market/tickers') return ok(KNOWN.map((id, i) => ({ instType: 'SPOT', instId: id, last: String(95000 - i * 91700), lastSz: '0.01', askPx: '95000.2', askSz: '1', bidPx: '95000.1', bidSz: '2', open24h: '94800', high24h: '95600', low24h: '94100', volCcy24h: '1170000000', vol24h: '12345.6', sodUtc0: '94900', sodUtc8: '94950', ts: '1766916000000' })));
    if (req.path === '/api/v5/market/history-candles') {
      const id = q.get('instId');
      if (!KNOWN.includes(id)) return bad();
      if (q.get('bar') !== '1Dutc') return { json: { code: '51000', msg: 'Parameter bar error', data: [] } };
      const before = Number(q.get('before') || 0); const after = Number(q.get('after') || Infinity);
      const base = id === 'BTC-USDT' ? 95000 : 3300;
      const rows = Array.from({ length: days }, (_, k) => { const t = Date.UTC(2026, 11, 20 + k); const b = base + k * 10; return [String(t), String(b), String(b + 50), String(b - 50), String(b + 5), '123.45', '11728000.1', '11728000.1', k === days - 1 ? '0' : '1']; }).filter((r) => Number(r[0]) > before && Number(r[0]) < after).reverse();
      return ok(rows);
    }
    return { status: 404, json: { code: '404', msg: 'Not Found', data: [] } };
  };
  return { handler, advance: () => { days = 5; } };
};

module.exports = { createOkxApi, ORIGIN };
