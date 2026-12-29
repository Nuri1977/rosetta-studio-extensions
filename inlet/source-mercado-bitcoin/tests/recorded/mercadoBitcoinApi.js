'use strict';
// Recorded Mercado Bitcoin public API v4 for the tests, written by hand in the
// shape of the documented API (api.mercadobitcoin.net/api/v4/docs: /symbols
// and /candles as columns, /tickers?symbols=, /{symbol}/trades?from=); NOT
// captured from the real service. The prices are made up.

const ORIGIN = 'https://api.mercadobitcoin.net';
const T = Date.UTC(2026, 11, 27, 12) / 1000;
const D = (d) => Date.UTC(2026, 11, d) / 1000;

const createMercadoBitcoinApi = () => {
  const trades = { 'BTC-BRL': [{ tid: 9001, date: T, type: 'buy', price: '580000', amount: '0.01' }, { tid: 9002, date: T + 1, type: 'sell', price: '580010', amount: '0.02' }], 'ETH-BRL': [{ tid: 7001, date: T + 2, type: 'buy', price: '21000', amount: '1' }] };
  const kl = [[D(20), 570000, 585000, 568000, 580000, 12.5], [D(21), 580000, 590000, 579000, 582000, 10.1]];
  const err = { status: 400, json: { code: 'API|INVALID_PARAMETER', message: 'invalid symbol' } };
  const handler = (req) => {
    const p = req.path.replace(/^\/api\/v4/, '');
    if (p === '/symbols') return { json: { symbol: ['BTC-BRL', 'ETH-BRL'], description: ['Bitcoin', 'Ethereum'], currency: ['BRL', 'BRL'], 'base-currency': ['BTC', 'ETH'], 'exchange-listed': [true, true], 'exchange-traded': [true, true], minmovement: ['1', '1'], pricescale: [100000000, 100000000], type: ['CRYPTO', 'CRYPTO'], timezone: ['America/Sao_Paulo', 'America/Sao_Paulo'], 'session-regular': ['24x7', '24x7'], 'withdrawal-fee': ['0.0004', '0.005'], 'withdraw-minimum': ['0.001', '0.01'], 'deposit-minimum': ['0.0001', '0.001'] } };
    if (p === '/tickers') { const list = (req.query.get('symbols') || '').split(','); if (list.some((s) => !trades[s])) return err; return { json: list.map((s) => ({ pair: s, high: '590000', low: '579000', vol: '10.1', last: '582000', buy: '581990', sell: '582010', open: '580000', date: T + 10 })) }; }
    const m = p.match(/^\/([A-Z0-9-]+)\/trades$/);
    if (m) { if (!trades[m[1]]) return err; const from = Number(req.query.get('from') || 0); return { json: trades[m[1]].filter((t) => t.date >= from) }; }
    if (p === '/candles') {
      const from = Number(req.query.get('from')); const to = Number(req.query.get('to'));
      if (!trades[req.query.get('symbol')] || req.query.get('resolution') !== '1d' || !from || !to) return err;
      const rows = kl.filter((k) => k[0] >= from && k[0] <= to);
      return { json: { t: rows.map((r) => r[0]), o: rows.map((r) => String(r[1])), h: rows.map((r) => String(r[2])), l: rows.map((r) => String(r[3])), c: rows.map((r) => String(r[4])), v: rows.map((r) => String(r[5])) } };
    }
    return { status: 404, json: { code: 'API|NOT_FOUND', message: 'not found' } };
  };
  return { handler, advance: () => { trades['BTC-BRL'].push({ tid: 9003, date: T + 86400, type: 'buy', price: '583000', amount: '0.03' }); kl.push([D(22), 582000, 591000, 581000, 586000, 8.8]); } };
};

module.exports = { createMercadoBitcoinApi, ORIGIN };
