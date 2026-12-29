'use strict';
// Recorded GeckoTerminal API v2 for the tests, written by hand in the shape of
// the documented API (apiguide.geckoterminal.com: JSON:API answers with data,
// attributes and relationships, /networks paged with links.next,
// /networks/trending_pools, /networks/{network}/pools and
// /networks/{network}/pools/{address}/ohlcv/day with ohlcv_list rows of
// [unix seconds, open, high, low, close, volume]); NOT captured from the real
// service. The figures are made up.

const ORIGIN = 'https://api.geckoterminal.com';
const sec = (d) => Date.UTC(2026, 11, d) / 1000;
const pool = (net, address, name, px) => ({ id: `${net}_${address}`, type: 'pool', attributes: { base_token_price_usd: String(px), base_token_price_native_currency: '1.0', quote_token_price_usd: '1.0', base_token_price_quote_token: String(px), address, name, pool_created_at: '2021-05-05T21:42:11Z', fdv_usd: '400000000000', market_cap_usd: null, price_change_percentage: { m5: '0.1', h1: '-0.2', h6: '1', h24: '2.5' }, transactions: { m5: { buys: 2, sells: 1 }, h1: { buys: 50, sells: 40 }, h24: { buys: 1500, sells: 1400 } }, volume_usd: { m5: '1000', h1: '200000', h6: '900000', h24: '3500000.5' }, reserve_in_usd: '150000000.25' }, relationships: { base_token: { data: { id: `${net}_0xbase`, type: 'token' } }, quote_token: { data: { id: `${net}_0xquote`, type: 'token' } }, dex: { data: { id: 'uniswap_v3', type: 'dex' } } } });

const createGeckoterminalApi = () => {
  const weth = pool('eth', '0x88e6a0c2ddd26feeb64f039a2c41296fcb3f5640', 'WETH / USDC 0.05%', 3400.5);
  const days = [[sec(27), 3390, 3420, 3380, 3400, 12000000], [sec(26), 3350, 3395, 3340, 3390, 11000000]];
  const handler = (req) => {
    if (req.headers.accept !== 'application/json;version=20230302') return { status: 406, json: { errors: [{ status: '406', title: 'Not Acceptable' }] } };
    if (req.path === '/api/v2/networks') {
      const p = Number(req.query.get('page') || 1);
      if (p === 1) return { json: { data: [{ id: 'eth', type: 'network', attributes: { name: 'Ethereum', coingecko_asset_platform_id: 'ethereum' } }, { id: 'solana', type: 'network', attributes: { name: 'Solana', coingecko_asset_platform_id: 'solana' } }], links: { first: '...?page=1', prev: null, next: '...?page=2', last: '...?page=2' } } };
      if (p === 2) return { json: { data: [{ id: 'base', type: 'network', attributes: { name: 'Base', coingecko_asset_platform_id: 'base' } }], links: { first: '...?page=1', prev: '...?page=1', next: null, last: '...?page=2' } } };
      return { json: { data: [], links: {} } };
    }
    if (req.path === '/api/v2/networks/trending_pools') return { json: { data: [weth, pool('solana', 'Czfq3xZZDmsdGdUyrNLtRhGc47cXcZtLG4crryfu44zE', 'SOL / USDC', 190)], included: [] } };
    if (req.path === '/api/v2/networks/eth/pools') return { json: { data: [weth] } };
    if (req.path === '/api/v2/networks/solana/pools') return { json: { data: [pool('solana', 'Czfq3xZZDmsdGdUyrNLtRhGc47cXcZtLG4crryfu44zE', 'SOL / USDC', 190), pool('solana', '58oQChx4yWmvKdwLLZzBi4ChoCc2fqCUWBkwMihLYQo2', 'SOL / USDC', 190.1)] } };
    if (req.path === '/api/v2/networks/eth/pools/0x88e6a0c2ddd26feeb64f039a2c41296fcb3f5640/ohlcv/day') return { json: { data: { id: 'x', type: 'ohlcv_request_response', attributes: { ohlcv_list: days } }, meta: { base: { symbol: 'WETH' }, quote: { symbol: 'USDC' } } } };
    if (req.path.includes('/ohlcv/')) return { status: 404, json: { errors: [{ status: '404', title: 'Not Found' }] } };
    return { status: 404, json: { errors: [{ status: '404', title: 'Not Found' }] } };
  };
  return { handler, advance: () => { days[0] = [sec(27), 3390, 3420, 3380, 3410, 12500000]; } };
};

module.exports = { createGeckoterminalApi, ORIGIN };
