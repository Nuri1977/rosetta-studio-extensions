'use strict';
// Recorded DefiLlama answers for the tests, written by hand in the shape of
// the DefiLlama API documentation (api-docs.defillama.com); NOT captured
// from the real service. Every figure in it is made up.
//
// api.llama.fi/protocols and /v2/chains are lists; /v2/historicalChainTvl/
// {chain} is a list of { date (seconds), tvl }; stablecoins.llama.fi/
// stablecoins is { peggedAssets }; yields.llama.fi/pools is { status, data }.
// An unknown chain is a 400 with a text answer.

const API = 'https://api.llama.fi';
const STABLE = 'https://stablecoins.llama.fi';
const YIELDS = 'https://yields.llama.fi';
const D = 86400;

const createDefiLlamaApi = (today) => {
  let days = 300;
  const api = (req) => {
    if (req.path === '/protocols') return { json: [
      { id: '1', name: 'Aave V3', slug: 'aave-v3', symbol: 'AAVE', category: 'Lending', chain: 'Multi-Chain', chains: ['Ethereum', 'Arbitrum'], url: 'https://aave.com', twitter: 'aave', gecko_id: null, cmcId: null, parentProtocol: 'parent#aave', listedAt: 1647648000, tvl: 2.1e10, change_1h: 0.1, change_1d: -1.2, change_7d: 3.4, mcap: null, chainTvls: { Ethereum: 1.8e10, Arbitrum: 3e9 }, audits: '2', oracles: ['Chainlink'], forkedFrom: [], description: 'Lending protocol' },
      { id: '2', name: 'Lido', slug: 'lido', symbol: 'LDO', category: 'Liquid Staking', chain: 'Ethereum', chains: ['Ethereum'], url: 'https://lido.fi', twitter: 'LidoFinance', gecko_id: 'lido-dao', cmcId: '8000', listedAt: 1608000000, tvl: 2.8e10, change_1h: 0, change_1d: 0.5, change_7d: null, mcap: 1.5e9, chainTvls: { Ethereum: 2.8e10 }, audits: '3', oracles: [], forkedFrom: [], description: 'Liquid staking' },
    ] };
    if (req.path === '/v2/chains') return { json: [{ gecko_id: 'ethereum', tvl: 6e10, tokenSymbol: 'ETH', cmcId: '1027', name: 'Ethereum', chainId: 1 }, { gecko_id: 'solana', tvl: 9e9, tokenSymbol: 'SOL', cmcId: '5426', name: 'Solana', chainId: null }, { gecko_id: null, tvl: 1e6, tokenSymbol: null, cmcId: null, name: 'Tiny', chainId: null }] };
    const m = /^\/v2\/historicalChainTvl\/(.+)$/.exec(req.path);
    if (m) {
      if (!['Ethereum', 'Solana'].includes(decodeURIComponent(m[1]))) return { status: 400, text: 'Chain not found' };
      return { json: Array.from({ length: days }, (_, i) => ({ date: today - (days - 1 - i) * D, tvl: 1e9 + i })) };
    }
    return { status: 404, text: 'Not found' };
  };
  const stable = (req) => (req.path === '/stablecoins' && req.query.get('includePrices') === 'true' ? { json: { peggedAssets: [
    { id: '1', name: 'Tether', symbol: 'USDT', gecko_id: 'tether', pegType: 'peggedUSD', priceSource: 'defillama', pegMechanism: 'fiat-backed', circulating: { peggedUSD: 1.4e11 }, circulatingPrevDay: { peggedUSD: 1.39e11 }, circulatingPrevWeek: { peggedUSD: 1.38e11 }, circulatingPrevMonth: { peggedUSD: 1.3e11 }, chains: ['Tron', 'Ethereum'], price: 1.0002 },
    { id: '2', name: 'USDC', symbol: 'USDC', gecko_id: 'usd-coin', pegType: 'peggedUSD', priceSource: 'defillama', pegMechanism: 'fiat-backed', circulating: { peggedUSD: 6e10 }, circulatingPrevDay: { peggedUSD: 6e10 }, circulatingPrevWeek: {}, circulatingPrevMonth: { peggedUSD: 5e10 }, chains: ['Ethereum'], price: null },
  ] } } : { status: 404, text: 'Not found' });
  const yields = (req) => (req.path === '/pools' ? { json: { status: 'success', data: Array.from({ length: 25 }, (_, i) => ({ chain: i % 2 ? 'Ethereum' : 'Solana', project: 'aave-v3', symbol: 'USDC', tvlUsd: 1e6 * (i + 1), apyBase: 3.2, apyReward: i % 3 ? null : 1.1, apy: 4.3, rewardTokens: i % 3 ? null : ['0xabc'], pool: `pool-${i}`, apyPct1D: 0.1, apyPct7D: -0.2, apyPct30D: 0.5, stablecoin: true, ilRisk: 'no', exposure: 'single', predictions: { predictedClass: 'Stable/Up', predictedProbability: 70, binnedConfidence: 2 }, poolMeta: null, underlyingTokens: ['0xdef'], apyMean30d: 4.1, volumeUsd1d: null, volumeUsd7d: null })) } } : { status: 404, text: 'Not found' });
  const advance = () => { days += 2; };
  return { api, stable, yields, advance };
};

module.exports = { createDefiLlamaApi, API, STABLE, YIELDS };
