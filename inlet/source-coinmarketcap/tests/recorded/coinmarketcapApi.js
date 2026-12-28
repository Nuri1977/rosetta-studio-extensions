'use strict';
// Recorded CoinMarketCap API for the tests, written by hand in the shape of the
// CoinMarketCap API documentation (coinmarketcap.com/api/documentation/v1);
// NOT captured from the real API. Every coin and figure in it is made up.
//
// The key goes in the X-CMC_PRO_API_KEY header on pro-api.coinmarketcap.com.
// Every answer is { status: { timestamp, error_code, error_message, credit_count }, data }.
// Listings and the maps take start (from 1) and limit; quotes sit under
// quote.<currency>. A bad key answers 401 with status.error_code 1001.

const ORIGIN = 'https://pro-api.coinmarketcap.com';
const ok = (data) => ({ json: { status: { timestamp: '2026-12-27T10:00:00.000Z', error_code: 0, error_message: null, elapsed: 10, credit_count: 1 }, data } });

const createCoinmarketcapApi = () => {
  let calls = 0;
  let extra = 0;
  const handler = (req) => {
    if (req.headers['x-cmc_pro_api_key'] !== 'cmc-key') return { status: 401, json: { status: { error_code: 1001, error_message: 'This API Key is invalid.', credit_count: 0 } } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { status: { error_code: 1008, error_message: "You've exceeded your API Key's HTTP request rate limit." } } };
    const q = req.query;
    if (req.path === '/v1/key/info') return ok({ plan: { credit_limit_monthly: 10000 }, usage: { current_month: { credits_used: 120, credits_left: 9880 } } });
    if (req.path === '/v1/cryptocurrency/listings/latest') {
      const cur = q.get('convert');
      if (cur !== 'EUR' || q.get('limit') !== '3') return { status: 400, json: { status: { error_code: 400, error_message: 'Invalid value for "convert"' } } };
      return ok(Array.from({ length: 3 }, (_, k) => ({ id: k + 1, name: `Coin ${k}`, symbol: `C${k}`, slug: `coin-${k}`, cmc_rank: k + 1, num_market_pairs: 500 - k, circulating_supply: 19e6, total_supply: 19e6, max_supply: k === 0 ? 21e6 : null, infinite_supply: k !== 0, date_added: '2013-04-28T00:00:00.000Z', last_updated: '2026-12-27T09:59:00.000Z', tags: ['mineable'], platform: null, quote: { [cur]: { price: 1000 - k + extra, volume_24h: 2e9, percent_change_1h: 0.1, percent_change_24h: -1.2, percent_change_7d: 3.4, market_cap: 1.9e12, fully_diluted_market_cap: 2e12, last_updated: '2026-12-27T09:59:00.000Z' } } })));
    }
    if (req.path === '/v1/cryptocurrency/map') {
      const start = Number(q.get('start'));
      const all = 5002 + extra;
      const n = Math.max(0, Math.min(Number(q.get('limit')), all - start + 1));
      return ok(Array.from({ length: n }, (_, i) => ({ id: start + i, rank: start + i, name: `Coin ${start + i}`, symbol: `C${start + i}`, slug: `coin-${start + i}`, is_active: 1, first_historical_data: '2018-01-01T00:00:00.000Z', last_historical_data: '2026-12-27T09:00:00.000Z', platform: i % 2 ? { id: 1027, name: 'Ethereum', symbol: 'ETH', slug: 'ethereum', token_address: '0xabc' } : null })));
    }
    if (req.path === '/v1/exchange/map') return ok(Number(q.get('start')) > 1 ? [] : [{ id: 270, name: 'Exchange One', slug: 'exchange-one', is_active: 1, first_historical_data: '2018-04-26T00:00:00.000Z', last_historical_data: '2026-12-27T09:00:00.000Z' }]);
    if (req.path === '/v1/fiat/map') return ok([{ id: 2781, name: 'United States Dollar', sign: '$', symbol: 'USD' }, { id: 2790, name: 'Euro', sign: '€', symbol: 'EUR' }]);
    if (req.path === '/v1/global-metrics/quotes/latest') return ok({ active_cryptocurrencies: 9000 + extra, active_exchanges: 700, active_market_pairs: 80000, btc_dominance: 57.1, eth_dominance: 11.9, last_updated: '2026-12-27T09:5' + extra + ':00.000Z', quote: { EUR: { total_market_cap: 3.1e12, total_volume_24h: 1e11 } } });
    return { status: 404, json: { status: { error_code: 404, error_message: 'Not found' } } };
  };
  return { handler, advance: () => { extra = 2; } };
};

module.exports = { createCoinmarketcapApi, ORIGIN };
