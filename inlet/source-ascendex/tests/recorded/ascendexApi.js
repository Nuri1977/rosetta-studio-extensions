'use strict';
// Recorded AscendEX public API for the tests, written by hand in the shape of
// the documented API (ascendex.github.io/ascendex-pro-api: cash/products,
// v2/assets, spot/ticker, trades and barhist, with code 0 for success); NOT
// captured from the real service. The prices are made up.

const ORIGIN = 'https://ascendex.com';
const ok = (data) => ({ json: { code: 0, data } });
const T = Date.UTC(2026, 11, 27, 12);
const D = (d) => Date.UTC(2026, 11, d);

const createAscendexApi = () => {
  let seq = 0;
  const tr = (ts, p, q) => { seq += 1; return { p, q, ts, bm: seq % 2 === 0, seqnum: 1000 + seq }; };
  const trades = { 'BTC/USDT': [tr(T, '95000', '0.01'), tr(T + 1000, '95001', '0.02')], 'ETH/USDT': [tr(T + 500, '3400', '1')] };
  const bars = [[D(20), '94000', '95500', '93800', '95000', '12.5'], [D(21), '95000', '96000', '94900', '95200', '10.1']];
  const bad = { json: { code: 100002, message: 'Invalid symbol' } };
  const handler = (req) => {
    const sym = req.query.get('symbol');
    if (req.path === '/api/pro/v1/cash/products') return ok([{ symbol: 'BTC/USDT', displayName: 'BTC/USDT', domain: 'USDS', tradingStartTime: 1546300800000, collapseDecimals: '1,0.1,0.01', minQty: '0.000000001', maxQty: '1000000000', minNotional: '5', maxNotional: '400000', statusCode: 'Normal', statusMessage: '', tickSize: '0.01', useTick: false, lotSize: '0.00001', useLot: false, commissionType: 'Quote', commissionReserveRate: '0.001', qtyScale: 5, priceScale: 2, notionalScale: 4 }]);
    if (req.path === '/api/pro/v2/assets') return ok([{ assetCode: 'BTC', assetName: 'Bitcoin', precisionScale: 9, nativeScale: 8, blockChain: [{ chainName: 'Bitcoin', withdrawFee: '0.0005', allowDeposit: true, allowWithdraw: true, minDepositAmt: '0.0001', minWithdrawal: '0.001', numConfirmations: 2 }] }]);
    if (req.path === '/api/pro/v1/spot/ticker') { const list = (sym || '').split(','); if (list.some((s) => !trades[s])) return bad; return ok(list.map((s) => ({ symbol: s, open: '94000', close: '95001', high: '96000', low: '93800', volume: '1000.5', ask: ['95001.1', '0.7'], bid: ['95000.9', '0.5'], type: 'spot' }))); }
    if (req.path === '/api/pro/v1/trades') return trades[sym] ? ok({ m: 'trades', symbol: sym, data: [...trades[sym]] }) : bad;
    if (req.path === '/api/pro/v1/barhist') {
      const from = Number(req.query.get('from')); const to = Number(req.query.get('to'));
      if (!trades[sym] || req.query.get('interval') !== '1d' || !from || !to) return bad;
      return ok(bars.filter((b) => b[0] >= from && b[0] <= to).map(([ts, o, h, l, c, v]) => ({ m: 'bar', s: sym, data: { i: '1d', ts, o, c, h, l, v } })));
    }
    return { status: 404, json: { code: 100001, message: 'Not found' } };
  };
  return { handler, advance: () => { trades['BTC/USDT'].push(tr(T + 86400000, '95500', '0.03')); bars.push([D(22), '95200', '96100', '95000', '95600', '8.8']); } };
};

module.exports = { createAscendexApi, ORIGIN };
