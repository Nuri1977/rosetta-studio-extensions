'use strict';
// Recorded Hyperliquid info API for the tests, written by hand in the shape of
// the documented API (hyperliquid.gitbook.io: POST /info with type meta,
// metaAndAssetCtxs, spotMeta, fundingHistory and candleSnapshot; numbers as
// text, times in milliseconds); NOT captured from the real service. The
// prices are made up.

const ORIGIN = 'https://api.hyperliquid.xyz';
const ms = (d, h = 0) => Date.UTC(2026, 11, d, h);
const meta = { universe: [{ name: 'BTC', szDecimals: 5, maxLeverage: 40 }, { name: 'ETH', szDecimals: 4, maxLeverage: 25 }, { name: 'kPEPE', szDecimals: 0, maxLeverage: 10, onlyIsolated: true }], marginTables: [] };
const ctx = (px) => ({ funding: '0.0000125', openInterest: '1200.5', prevDayPx: String(px - 500), dayNtlVlm: '1500000000.5', premium: '0.0002', oraclePx: String(px), markPx: String(px + 5), midPx: String(px + 4), impactPxs: [String(px + 3), String(px + 6)], dayBaseVlm: '15000.2' });

const createHyperliquidApi = () => {
  const funding = { BTC: [{ coin: 'BTC', fundingRate: '0.0000125', premium: '-0.0001', time: ms(27, 8) }, { coin: 'BTC', fundingRate: '0.000013', premium: '-0.00009', time: ms(27, 9) }], ETH: [{ coin: 'ETH', fundingRate: '0.00001', premium: '0.0001', time: ms(27, 9) }] };
  const candle = (coin, d, o) => ({ t: ms(d), T: ms(d + 1) - 1, s: coin, i: '1d', o: String(o), c: String(o + 100), h: String(o + 300), l: String(o - 200), v: '1234.5', n: 52000 });
  const candles = { BTC: [candle('BTC', 26, 94000), candle('BTC', 27, 94100)], ETH: [candle('ETH', 27, 3400)] };
  const handler = (req) => {
    if (req.method !== 'POST' || req.path !== '/info') return { status: 404, json: 'not found' };
    const b = req.body || {};
    if (b.type === 'meta') return { json: meta };
    if (b.type === 'metaAndAssetCtxs') return { json: [meta, [ctx(95000), ctx(3400), ctx(0.02)]] };
    if (b.type === 'spotMeta') return { json: { tokens: [{ name: 'USDC', szDecimals: 8, weiDecimals: 8, index: 0, tokenId: '0x6d1e7cde53ba9467b783cb7c530ce054', isCanonical: true, evmContract: null, fullName: null }, { name: 'HYPE', szDecimals: 2, weiDecimals: 8, index: 150, tokenId: '0x0d01dc56dcaaca66ad901c959b4011ec', isCanonical: false, evmContract: { address: '0x2222222222222222222222222222222222222222', evm_extra_wei_decimals: 0 }, fullName: 'Hyperliquid' }], universe: [{ name: 'PURR/USDC', tokens: [1, 0], index: 0, isCanonical: true }, { name: '@107', tokens: [150, 0], index: 107, isCanonical: false }] } };
    if (b.type === 'fundingHistory' || b.type === 'candleSnapshot') {
      const coin = b.type === 'fundingHistory' ? b.coin : b.req && b.req.coin;
      const start = b.type === 'fundingHistory' ? b.startTime : b.req && b.req.startTime;
      if (typeof start !== 'number') return { status: 422, text: 'Failed to deserialize the JSON body into the target type' };
      const list = (b.type === 'fundingHistory' ? funding : candles)[coin];
      if (!list) return { json: [] };
      return { json: list.filter((r) => (r.time ?? r.t) >= start) };
    }
    return { status: 422, text: 'Failed to deserialize the JSON body into the target type' };
  };
  return { handler, advance: () => { funding.BTC.push({ coin: 'BTC', fundingRate: '0.000014', premium: '-0.00008', time: ms(27, 10) }); candles.BTC[1] = { ...candles.BTC[1], c: '94500' }; } };
};

module.exports = { createHyperliquidApi, ORIGIN };
