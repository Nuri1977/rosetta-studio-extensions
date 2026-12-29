'use strict';
// Recorded Pionex public API for the tests, written by hand in the shape of the
// documented API (pionex-doc.gitbook.io: /api/v1/common/symbols,
// /api/v1/market/tickers, /api/v1/market/trades (the latest trades) and
// /api/v1/market/klines (the latest candles), times in milliseconds); NOT
// captured from the real service. The prices are made up.

const ORIGIN = 'https://api.pionex.com';
const T0 = Date.UTC(2026, 11, 20, 10);
const ok = (data) => ({ json: { result: true, data, timestamp: T0 + 7200000 } });
const bad = (code, message) => ({ status: 400, json: { result: false, code, message, timestamp: T0 } });

const createPionexApi = () => {
  let n = 0;
  const trades = { BTC_USDT: [], ETH_USDT: [] };
  const add = (s, ts, price) => { n += 1; trades[s].unshift({ symbol: s, tradeId: `6000${n}`, price: String(price), size: '0.01', side: n % 2 ? 'BUY' : 'SELL', timestamp: ts }); };
  for (let i = 0; i < 3; i += 1) add('BTC_USDT', T0 + i * 60000, 95000 + i);
  add('ETH_USDT', T0 + 3600000, 3400);
  const klines = { BTC_USDT: [], ETH_USDT: [] };
  const k = (d) => ({ time: Date.UTC(2026, 11, d), open: '94500', close: String(95000 + d), high: '96000', low: '94000', volume: '310.5' });
  for (let d = 21; d <= 27; d += 1) klines.BTC_USDT.unshift(k(d));
  klines.ETH_USDT.push(k(27));
  const sym = (s, base) => ({ symbol: s, type: 'SPOT', baseCurrency: base, quoteCurrency: 'USDT', basePrecision: 6, quotePrecision: 2, amountPrecision: 8, minAmount: '10', minTradeSize: '0.000001', maxTradeSize: '1000', minTradeDumping: '0.000001', maxTradeDumping: '10', enable: true, buyCeiling: '1.1', sellFloor: '0.9' });
  const handler = (req) => {
    if (req.path === '/api/v1/common/symbols') return ok({ symbols: [sym('BTC_USDT', 'BTC'), sym('ETH_USDT', 'ETH')] });
    if (req.path === '/api/v1/market/tickers') return ok({ tickers: [{ symbol: 'BTC_USDT', time: T0 + 7200000, open: '94500', close: '95002', high: '96000', low: '94000', volume: '310.5', amount: '29500000', count: 120400 }] });
    if (req.path === '/api/v1/market/trades') { const t = trades[req.query.get('symbol')]; return t ? ok({ trades: t.slice(0, Number(req.query.get('limit') || 100)) }) : bad('TRADE_INVALID_SYMBOL', 'invalid symbol'); }
    if (req.path === '/api/v1/market/klines') {
      const c = klines[req.query.get('symbol')];
      if (!c) return bad('TRADE_INVALID_SYMBOL', 'invalid symbol');
      if (!req.query.get('interval')) return bad('TRADE_PARAMETER_ERROR', 'interval is required');
      return ok({ klines: c.slice(0, Number(req.query.get('limit') || 100)) });
    }
    return { status: 404, json: { result: false, code: 'NOT_FOUND', message: 'Not found' } };
  };
  return { handler, advance: () => { add('BTC_USDT', T0 + 86400000, 95500); klines.BTC_USDT.unshift(k(28)); } };
};

module.exports = { createPionexApi, ORIGIN };
