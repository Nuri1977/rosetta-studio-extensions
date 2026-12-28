'use strict';
// Recorded CoinGecko API v3 for the tests, written by hand in the shape of the
// CoinGecko API documentation (docs.coingecko.com); NOT captured from the real
// API. Every coin, exchange and figure in it is made up.
//
// A Demo key goes in the x-cg-demo-api-key header on api.coingecko.com/api/v3.
// /coins/markets and /exchanges page with per_page and page and answer a bare
// list; /coins/list and /coins/categories answer a bare list; /global answers
// { data: {...} }. A bad key answers 401 { status: { error_code, error_message } }.

const ORIGIN = 'https://api.coingecko.com';

const createCoingeckoApi = () => {
  let calls = 0;
  let extra = 0;
  const coin = (k) => ({ id: `coin-${k}`, symbol: `c${k}`, name: `Coin ${k}`, image: 'https://example.com/c.png', current_price: 100 - k, market_cap: 1e9 - k * 1e6, market_cap_rank: k + 1, fully_diluted_valuation: null, total_volume: 5e6, high_24h: 101 - k, low_24h: 99 - k, price_change_24h: -0.5, price_change_percentage_24h: -0.49, circulating_supply: 1e7, total_supply: 2e7, max_supply: null, ath: 150, ath_date: '2025-11-10T14:24:11.849Z', atl: 0.5, atl_date: '2019-03-01T00:00:00.000Z', last_updated: '2026-12-27T10:00:00.000Z' });
  const handler = (req) => {
    if (req.headers['x-cg-demo-api-key'] !== 'cg-demo') return { status: 401, json: { status: { error_code: 10002, error_message: 'API Key Missing' } } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { status: { error_code: 429, error_message: "You've exceeded the Rate Limit" } } };
    const q = req.query;
    if (req.path === '/api/v3/ping') return { json: { gecko_says: '(V3) To the Moon!' } };
    if (req.path === '/api/v3/coins/markets') {
      if (q.get('vs_currency') !== 'eur') return { status: 400, json: { error: 'invalid vs_currency' } };
      const per = Number(q.get('per_page')); const page = Number(q.get('page'));
      const all = 260 + extra;
      return { json: Array.from({ length: Math.max(0, Math.min(per, all - (page - 1) * per)) }, (_, i) => coin((page - 1) * per + i)) };
    }
    if (req.path === '/api/v3/coins/list') return { json: Array.from({ length: 4 + extra }, (_, k) => ({ id: `coin-${k}`, symbol: `c${k}`, name: `Coin ${k}` })) };
    if (req.path === '/api/v3/coins/categories') return { json: [{ id: 'layer-1', name: 'Layer 1 (L1)', market_cap: 2.1e12, market_cap_change_24h: 1.2, content: '', top_3_coins: [], volume_24h: 8e10, updated_at: '2026-12-27T09:55:00.000Z' }, { id: 'meme-token', name: 'Meme', market_cap: 5e10, market_cap_change_24h: -3.1, content: '', top_3_coins: [], volume_24h: 4e9, updated_at: '2026-12-27T09:55:00.000Z' }] };
    if (req.path === '/api/v3/exchanges') {
      const page = Number(q.get('page'));
      if (page > 1) return { json: [] };
      return { json: [{ id: 'xchg-one', name: 'Exchange One', year_established: 2017, country: 'Malta', description: '', url: 'https://example.com', image: '', has_trading_incentive: false, trust_score: 10, trust_score_rank: 1, trade_volume_24h_btc: 120000.5, trade_volume_24h_btc_normalized: 80000.1 }, { id: 'xchg-two', name: 'Exchange Two', year_established: null, country: null, description: '', url: 'https://example.org', image: '', has_trading_incentive: null, trust_score: 8, trust_score_rank: 2, trade_volume_24h_btc: 9000, trade_volume_24h_btc_normalized: 7000 }] };
    }
    if (req.path === '/api/v3/global') return { json: { data: { active_cryptocurrencies: 17000 + extra, upcoming_icos: 0, ongoing_icos: 49, ended_icos: 3376, markets: 1200, total_market_cap: { usd: 3.4e12, eur: 3.1e12 }, total_volume: { usd: 1.1e11 }, market_cap_percentage: { btc: 57.2, eth: 11.8 }, market_cap_change_percentage_24h_usd: -0.8, updated_at: 1798365600 + extra * 600 } } };
    return { status: 404, json: { error: 'Incorrect path' } };
  };
  return { handler, advance: () => { extra = 2; } };
};

module.exports = { createCoingeckoApi, ORIGIN };
