'use strict';
// Recorded BtcTurk answers for the tests, written by hand in the shape of the
// BtcTurk public API documentation (docs.btcturk.com); NOT captured from the
// real service. Every price and trade in it is made up.
//
// /api/v2/server/exchangeinfo gives { data: { symbols, currencies } };
// /api/v2/ticker gives every pair's ticker, or one with pairSymbol;
// /api/v2/trades?pairSymbol=&last= gives the latest trades, newest first.
// Answers are { data, success, message, code }; a bad pair is 400.

const ORIGIN = 'https://api.btcturk.com';
const M = 60000;

const createBtcturkApi = (nowMs) => {
  const P = { BTCTRY: ['BTC', 'TRY', 3400000], ETHTRY: ['ETH', 'TRY', 120000], USDTTRY: ['USDT', 'TRY', 35] };
  let last = nowMs - 60 * M;
  const ok = (data) => ({ json: { data, success: true, message: null, code: 0 } });
  const handler = (req) => {
    if (req.path === '/api/v2/server/exchangeinfo') return ok({ timeZone: 'UTC', serverTime: last, symbols: Object.entries(P).map(([k, [n, d]], i) => ({ id: i + 1, name: k, nameNormalized: `${n}_${d}`, status: 'TRADING', numerator: n, denominator: d, numeratorScale: 8, denominatorScale: 2, hasFraction: false, filters: [{ filterType: 'PRICE_FILTER', minPrice: '0.0000000000001', tickSize: '10' }], orderMethods: ['MARKET', 'LIMIT'], displayFormat: '#,###', commissionFromNumerator: false, order: 1000 + i, priceRounding: false, isNew: false, minimumOrderAmount: '10', maximumOrderAmount: '20000000', minimumLimitOrderPrice: '1', maximumLimitOrderPrice: '100000000' })), currencies: ['BTC', 'ETH', 'USDT', 'TRY'].map((s, i) => ({ id: i + 1, symbol: s, minWithdrawal: '0.001', minDeposit: '0.0001', precision: 8, address: { minLenght: null, maxLenght: null }, currencyType: s === 'TRY' ? 'FIAT' : 'CRYPTO', tag: { enable: false }, color: '#f7931a', name: s, isAddressRenewable: true, getAutoAddressDisabled: false, isPartialWithdrawalEnabled: false, isNew: false })) });
    const sym = req.query.get('pairSymbol');
    if (sym && !P[sym]) return { status: 400, json: { data: null, success: false, message: `Invalid pair symbol: ${sym}`, code: 1 } };
    if (req.path === '/api/v2/ticker') return ok(Object.entries(P).filter(([k]) => !sym || k === sym).map(([k, [n, d, px]], i) => ({ pair: k, pairNormalized: `${n}_${d}`, timestamp: last, last: px, high: px * 1.02, low: px * 0.98, bid: px - 1, ask: px + 1, open: px * 0.99, volume: 123.4, average: px, daily: px * 0.01, dailyPercent: 1.01, denominatorSymbol: d, numeratorSymbol: n, order: 1000 + i })));
    if (req.path !== '/api/v2/trades') return { status: 404, json: { data: null, success: false, message: 'Not found', code: 404 } };
    if (!sym) return { status: 400, json: { data: null, success: false, message: 'pairSymbol is required', code: 1 } };
    const n = Math.min(Number(req.query.get('last') || 50), 50);
    const [nu, de, px] = P[sym];
    const out = [];
    for (let t = last, i = 0; i < n; t -= M, i += 1) out.push({ pair: sym, pairNormalized: `${nu}_${de}`, numerator: nu, denominator: de, date: t, tid: String(t / M * 10 + Object.keys(P).indexOf(sym)), price: String(px + (t / M) % 9), amount: '0.0123', side: (t / M) % 2 ? 'buy' : 'sell' });
    return ok(out);
  };
  const advance = () => { last += 20 * M; };
  return { handler, advance };
};

module.exports = { createBtcturkApi, ORIGIN };
