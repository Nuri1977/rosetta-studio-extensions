'use strict';
// Recorded mempool.space REST API for the tests, written by hand in the shape
// of its documentation (mempool.space/docs/api/rest); NOT captured from the
// real API. Every block and number in it is made up.
//
// No key. /api/v1/blocks answers the newest 15 blocks with their extras,
// newest first, and /api/v1/blocks/<height> the 15 from that height down.
// Block times are Unix seconds. /api/v1/mining/pools/<period> answers
// { pools, blockCount, lastEstimatedHashrate }; a bad height or period is
// HTTP 400 with plain text.

const ORIGIN = 'https://mempool.space';
const T0 = Date.UTC(2026, 11, 27) / 1000;

const createMempoolApi = () => {
  let tip = 900030;
  let calls = 0;
  const block = (h) => ({ id: `0000000000000000000${h.toString(16)}aa`, height: h, version: 536870912, timestamp: T0 + (h - 900000) * 600, bits: 386043996, nonce: 1234567 + h, difficulty: 109780000000000.5, merkle_root: `mr${h}`, tx_count: 3000 + (h % 10), size: 1600000, weight: 3993000, previousblockhash: `0000000000000000000${(h - 1).toString(16)}aa`, mediantime: T0 + (h - 900006) * 600, extras: { totalFees: 2500000, medianFee: 3.5, feeRange: [1, 2, 3, 5, 20], reward: 315000000, avgFee: 830, avgFeeRate: 3, pool: { id: h % 2 ? 111 : 36, name: h % 2 ? 'Foundry USA' : 'AntPool', slug: h % 2 ? 'foundryusa' : 'antpool' } } });
  const page = (top) => Array.from({ length: 15 }, (_, k) => top - k).filter((h) => h >= 0 && h <= tip).map(block);
  const handler = (req) => {
    calls += 1;
    if (calls === 4) return { status: 429, text: 'Too Many Requests' };
    if (req.path === '/api/v1/fees/recommended') return { json: { fastestFee: 12, halfHourFee: 8, hourFee: 6, economyFee: 3, minimumFee: 1 } };
    if (req.path === '/api/v1/difficulty-adjustment') return { json: { progressPercent: 44.4, difficultyChange: 1.9, estimatedRetargetDate: 1767500000000, remainingBlocks: 1120, remainingTime: 672000000, previousRetarget: -0.7, previousTime: 1766300000, nextRetargetHeight: 901152, timeAvg: 600000, adjustedTimeAvg: 600000, timeOffset: 0, expectedBlocks: 890.5 } };
    let m = /^\/api\/v1\/mining\/pools\/(\w+)$/.exec(req.path);
    if (m) {
      if (!['24h', '3d', '1w', '1m', '3m', '6m', '1y', '2y', '3y', 'all'].includes(m[1])) return { status: 400, text: 'Invalid period' };
      return { json: { pools: [{ poolId: 111, name: 'Foundry USA', link: 'https://foundrydigital.com/', blockCount: 300, rank: 1, emptyBlocks: 0, slug: 'foundryusa', avgMatchRate: 99.8, avgFeeDelta: '-0.0012', poolUniqueId: 111 }, { poolId: 36, name: 'AntPool', link: 'https://www.antpool.com/', blockCount: 200, rank: 2, emptyBlocks: 1, slug: 'antpool', avgMatchRate: 99.5, avgFeeDelta: '0.0004', poolUniqueId: 44 }], blockCount: 1008, lastEstimatedHashrate: 8.1e20 } };
    }
    if (req.path === '/api/v1/blocks') return { json: page(tip) };
    m = /^\/api\/v1\/blocks\/(\d+)$/.exec(req.path);
    if (m) return { json: page(Number(m[1])) };
    return { status: 404, text: 'Not Found' };
  };
  return { handler, advance: () => { tip = 900040; } };
};

module.exports = { createMempoolApi, ORIGIN };
