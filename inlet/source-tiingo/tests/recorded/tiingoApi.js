'use strict';
// Recorded Tiingo answers for the tests, written by hand in the shape of the
// Tiingo API documentation (www.tiingo.com/documentation); NOT captured from
// a real account. Every ticker in it is made up.
//
// Answers are plain lists or objects; errors are { detail } with 401 (bad
// token) or 404 (unknown ticker). One 429 on the way.

const ORIGIN = 'https://api.tiingo.com';
const TOKEN = 'recorded0000000000000000000000000000tok';
const DAY = 86400000;
const D0 = Date.UTC(2025, 9, 1);
const iso = (t) => new Date(t).toISOString();

const createTiingoApi = () => {
  let calls = 0;
  let days = 60;
  const meta = { reco: { ticker: 'RECO', name: 'Recorded Corp', exchangeCode: 'NASDAQ', startDate: '1999-01-04', endDate: '2025-11-29', description: 'Made up.' }, smpl: { ticker: 'SMPL', name: 'Sample Fund', exchangeCode: 'NYSE ARCA', startDate: '2001-05-24', endDate: '2025-11-29', description: 'Made up.' } };
  const from = (q) => Date.parse(`${q.get('startDate')}T00:00:00Z`);
  const range = (q) => { const out = []; for (let k = 0; k < days; k += 1) { const t = D0 + k * DAY; if (t >= from(q)) out.push(t); } return out; };
  const handler = (req) => {
    if (req.headers.authorization !== `Token ${TOKEN}`) return { status: 401, json: { detail: 'Invalid token.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { detail: 'Too many requests' } };
    if (req.path === '/api/test') return { json: { message: 'You successfully sent a request' } };
    let m = req.path.match(/^\/tiingo\/daily\/([a-z]+)(\/prices)?$/);
    if (m) {
      if (!meta[m[1]]) return { status: 404, json: { detail: `Error: Ticker '${m[1]}' not found` } };
      if (!m[2]) return { json: meta[m[1]] };
      return { json: range(req.query).map((t, k) => ({ date: iso(t), open: 100 + k, high: 101 + k, low: 99 + k, close: 100.5 + k, volume: 1000 + k, adjOpen: 50 + k, adjHigh: 51 + k, adjLow: 49 + k, adjClose: 50.25 + k, adjVolume: 2000 + k, divCash: 0, splitFactor: 1 })) };
    }
    if (req.path === '/tiingo/crypto/prices') return { json: req.query.get('tickers').split(',').map((tk) => ({ ticker: tk, baseCurrency: tk.slice(0, 3), quoteCurrency: tk.slice(3), priceData: range(req.query).map((t) => ({ date: iso(t), open: 60000, high: 61000, low: 59000, close: 60500, volume: 12.5, volumeNotional: 756250, tradesDone: 431 })) })) };
    if (req.path === '/tiingo/fx/prices') return { json: req.query.get('tickers').split(',').flatMap((tk) => range(req.query).map((t) => ({ ticker: tk, date: iso(t), open: 1.08, high: 1.09, low: 1.07, close: 1.085 }))) };
    return { status: 404, json: { detail: 'Not found.' } };
  };
  const advance = () => { days += 1; };
  return { token: TOKEN, handler, advance };
};

module.exports = { createTiingoApi, ORIGIN };
