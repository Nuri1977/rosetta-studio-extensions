'use strict';
// Recorded Upbit answers for the tests, written by hand in the shape of the
// Upbit Open API documentation (global-docs.upbit.com); NOT captured from
// the real service. Every price in it is made up.
//
// /v1/market/all lists every market; /v1/ticker?markets=a,b gives one ticker
// each; /v1/candles/days takes market, count (at most 200) and to (the
// candles before that time) and gives candles newest first, with times
// without a zone (candle_date_time_utc). An unknown market is a 404
// { error: { name, message } }.

const ORIGIN = 'https://api.upbit.com';
const D = 86400000;

const createUpbitApi = (todayMs) => {
  const PRICES = { 'KRW-BTC': 140000000, 'KRW-ETH': 5000000 };
  let last = todayMs;
  const notFound = { status: 404, json: { error: { name: 404, message: 'Code not found' } } };
  const day = (t) => new Date(t).toISOString().slice(0, 19);
  const handler = (req) => {
    if (req.path === '/v1/market/all') return { json: [
      { market: 'KRW-BTC', korean_name: '비트코인', english_name: 'Bitcoin', market_warning: 'NONE', market_event: { warning: false, caution: { PRICE_FLUCTUATIONS: false } } },
      { market: 'KRW-ETH', korean_name: '이더리움', english_name: 'Ethereum', market_warning: 'NONE', market_event: { warning: false, caution: { PRICE_FLUCTUATIONS: false } } },
      { market: 'BTC-XRP', korean_name: '리플', english_name: 'XRP', market_warning: 'CAUTION', market_event: { warning: true, caution: { PRICE_FLUCTUATIONS: true } } },
    ] };
    if (req.path === '/v1/ticker') {
      const ms = String(req.query.get('markets') || '').split(',');
      if (!ms.length || ms.some((m) => !PRICES[m])) return notFound;
      return { json: ms.map((m) => ({ market: m, trade_date: '20261225', trade_time: '083000', trade_date_kst: '20261225', trade_time_kst: '173000', trade_timestamp: todayMs + 30600000, opening_price: PRICES[m], high_price: PRICES[m] * 1.02, low_price: PRICES[m] * 0.98, trade_price: PRICES[m] * 1.01, prev_closing_price: PRICES[m], change: 'RISE', change_price: PRICES[m] * 0.01, change_rate: 0.01, signed_change_price: PRICES[m] * 0.01, signed_change_rate: 0.01, trade_volume: 0.01, acc_trade_price: 1e11, acc_trade_price_24h: 2e11, acc_trade_volume: 900, acc_trade_volume_24h: 1800, highest_52_week_price: PRICES[m] * 1.3, highest_52_week_date: '2026-10-06', lowest_52_week_price: PRICES[m] * 0.6, lowest_52_week_date: '2026-03-01', timestamp: todayMs + 30600500 })) };
    }
    if (req.path !== '/v1/candles/days') return notFound;
    const m = req.query.get('market');
    if (!PRICES[m]) return notFound;
    const count = Number(req.query.get('count') || 1);
    if (count > 200) return { status: 400, json: { error: { name: 'invalid_parameter', message: 'count must be at most 200' } } };
    const to = req.query.get('to') ? Date.parse(req.query.get('to')) : last + D;
    const out = [];
    for (let t = Math.ceil(to / D) * D - D; t <= last && out.length < count && t >= 0; t -= D) {
      if (t >= to) continue; // eslint-disable-line no-continue
      const p = PRICES[m] + (t / D) % 100;
      out.push({ market: m, candle_date_time_utc: day(t), candle_date_time_kst: day(t + 9 * 3600000), opening_price: p, high_price: p + 50, low_price: p - 50, trade_price: p + 10, timestamp: t + D - 1, candle_acc_trade_price: 1e10, candle_acc_trade_volume: 80, prev_closing_price: p - 5, change_price: 15, change_rate: 0.0001 });
    }
    return { json: out };
  };
  const advance = () => { last += 2 * D; };
  return { handler, advance };
};

module.exports = { createUpbitApi, ORIGIN };
