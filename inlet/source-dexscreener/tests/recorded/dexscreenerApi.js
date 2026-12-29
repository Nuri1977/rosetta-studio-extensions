'use strict';
// Recorded DEX Screener API for the tests, written by hand in the shape of the
// documented API (docs.dexscreener.com: /token-profiles/latest/v1,
// /token-boosts/latest/v1 and top/v1 as lists, /latest/dex/search answering
// { schemaVersion, pairs }, prices as text, pairCreatedAt in milliseconds);
// NOT captured from the real service. The figures are made up.

const ORIGIN = 'https://api.dexscreener.com';
const profile = (chainId, tokenAddress, extra = {}) => ({ url: `https://dexscreener.com/${chainId}/${tokenAddress}`, chainId, tokenAddress, icon: 'https://example.invalid/icon.png', header: null, description: 'A sample token', links: [{ type: 'twitter', url: 'https://example.invalid/t' }], ...extra });
const pair = (chainId, dexId, pairAddress, base, quote, px) => ({ chainId, dexId, url: `https://dexscreener.com/${chainId}/${pairAddress}`, pairAddress, labels: ['v3'], baseToken: { address: base[0], name: base[1], symbol: base[1] }, quoteToken: { address: quote[0], name: quote[1], symbol: quote[1] }, priceNative: String(px), priceUsd: String(px), txns: { m5: { buys: 3, sells: 2 }, h1: { buys: 40, sells: 35 }, h6: { buys: 300, sells: 280 }, h24: { buys: 1200, sells: 1100 } }, volume: { h24: 5000000.5, h6: 1200000, h1: 200000, m5: 9000 }, priceChange: { m5: 0.1, h1: -0.3, h6: 1.2, h24: 2.5 }, liquidity: { usd: 25000000.5, base: 130000, quote: 12000000 }, fdv: 90000000000, marketCap: 90000000000, pairCreatedAt: Date.UTC(2024, 0, 15) });

const createDexscreenerApi = () => {
  const sol = pair('solana', 'raydium', '58oQChx4yWmvKdwLLZzBi4ChoCc2fqCUWBkwMihLYQo2', ['So11111111111111111111111111111111111111112', 'SOL'], ['EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', 'USDC'], 190.5);
  const handler = (req) => {
    if (req.path === '/token-profiles/latest/v1') return { json: [profile('solana', 'TokenAaa111'), profile('base', '0xaaa', { header: 'https://example.invalid/h.png' })] };
    if (req.path === '/token-boosts/latest/v1') return { json: [{ ...profile('solana', 'TokenAaa111'), amount: 10, totalAmount: 30 }] };
    if (req.path === '/token-boosts/top/v1') return { json: [{ ...profile('solana', 'TokenBbb222'), amount: 500, totalAmount: 500 }, { ...profile('ethereum', '0xbbb'), amount: 100, totalAmount: 1000 }] };
    if (req.path === '/latest/dex/search') {
      const q = req.query.get('q');
      if (q === 'SOL/USDC') return { json: { schemaVersion: '1.0.0', pairs: [sol, pair('solana', 'orca', 'Czfq3xZZDmsdGdUyrNLtRhGc47cXcZtLG4crryfu44zE', ['So11111111111111111111111111111111111111112', 'SOL'], ['EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', 'USDC'], 190.4)] } };
      if (q === 'SOL') return { json: { schemaVersion: '1.0.0', pairs: [sol] } };
      return { json: { schemaVersion: '1.0.0', pairs: [] } };
    }
    return { status: 404, text: 'Not Found' };
  };
  return { handler, advance: () => { sol.priceUsd = '191.2'; } };
};

module.exports = { createDexscreenerApi, ORIGIN };
