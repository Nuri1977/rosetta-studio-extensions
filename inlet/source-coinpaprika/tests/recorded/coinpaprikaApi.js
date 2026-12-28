'use strict';
// Recorded CoinPaprika answers for the tests, written by hand in the shape of
// the CoinPaprika API v1 documentation (api.coinpaprika.com); NOT captured
// from the real service. The coins and prices in it are made up.
//
// /v1/coins and /v1/tickers are plain lists, /v1/global one object, and
// /v1/coins/{id}/ohlcv/historical a list of daily candles from start to end.
// An unknown coin is a 404 { error: 'id not found' }.

const ORIGIN = 'https://api.coinpaprika.com';
const DAY = 86400000;
const COINS = ['btc-bitcoin', 'eth-ethereum', 'sam-sample-coin', 'tst-test-token'];

const createCoinPaprikaApi = (today) => {
  let last = today - DAY; // the last closed day
  const coin = (id, i) => ({ id, name: id.split('-').slice(1).join(' '), symbol: id.split('-')[0].toUpperCase(), rank: i + 1, is_new: false, is_active: true, type: i < 2 ? 'coin' : 'token' });
  const candle = (id, t) => {
    const p = 100 * (COINS.indexOf(id) + 1) + (t / DAY) % 50;
    return { time_open: new Date(t).toISOString().replace('.000', ''), time_close: new Date(t + DAY - 1000).toISOString().replace('.000', ''), open: p, high: p + 5, low: p - 5, close: p + 1, volume: 1000000 + p, market_cap: 50000000 + p };
  };
  const handler = (req) => {
    const p = req.path;
    if (p === '/v1/coins') return { json: COINS.map(coin) };
    if (p === '/v1/tickers') return { json: COINS.map((id, i) => ({ ...coin(id, i), circulating_supply: 1000 * (i + 1), total_supply: 2000 * (i + 1), max_supply: i ? 0 : 21000000, beta_value: 1.1, first_data_at: '2013-04-28T00:00:00Z', last_updated: new Date(last).toISOString(), quotes: { USD: { price: 100 * (i + 1), volume_24h: 5000 * (i + 1), market_cap: 90000 * (i + 1), percent_change_24h: 1.5, percent_change_7d: -2.25, ath_price: 200 * (i + 1), ath_date: '2021-11-10T16:51:00Z' } } })) };
    if (p === '/v1/global') return { json: { market_cap_usd: 2500000000000, volume_24h_usd: 90000000000, bitcoin_dominance_percentage: 55.5, cryptocurrencies_number: COINS.length, market_cap_ath_value: 3000000000000, market_cap_ath_date: '2021-11-10T16:51:00Z', volume_24h_ath_value: 1, volume_24h_ath_date: '2021-11-10T16:51:00Z', last_updated: Math.floor(last / 1000) } };
    const m = p.match(/^\/v1\/coins\/([^/]+)\/ohlcv\/historical$/);
    if (m) {
      if (!COINS.includes(m[1])) return { status: 404, json: { error: 'id not found' } };
      const start = Date.parse(`${req.query.get('start')}T00:00:00Z`);
      if (Number.isNaN(start)) return { status: 400, json: { error: 'invalid parameters' } };
      const out = [];
      for (let t = start; t <= last && out.length < Number(req.query.get('limit') || 1); t += DAY) out.push(candle(m[1], t));
      return { json: out };
    }
    return { status: 404, json: { error: 'not found' } };
  };
  const advance = () => { last += DAY; };
  return { handler, advance };
};

module.exports = { createCoinPaprikaApi, ORIGIN, DAY, COINS };
