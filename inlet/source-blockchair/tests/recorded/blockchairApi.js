'use strict';
// Recorded Blockchair answers for the tests, written by hand in the shape of
// the Blockchair API documentation (blockchair.com/api/docs); NOT captured
// from the real service. Every block and figure in it is made up.
//
// /{chain}/stats is { data, context }; /{chain}/blocks takes q (filters like
// time(2024-01-01 00:00:00..),id(100..)), s=id(asc) and limit (at most 100)
// and answers { data: [blocks], context: { code, limit, rows, total_rows } },
// times as "YYYY-MM-DD HH:MM:SS" in UTC. An unknown chain is a 400 with
// context.error.

const ORIGIN = 'https://api.blockchair.com';
const STEP = { bitcoin: 600, litecoin: 150 };

const createBlockchairApi = (nowSec) => {
  let last = nowSec;
  const fmt = (t) => new Date(t * 1000).toISOString().slice(0, 19).replace('T', ' ');
  const handler = (req) => {
    const [, chain, what] = req.path.split('/');
    if (!STEP[chain]) return { status: 400, json: { data: null, context: { code: 400, error: `Unknown chain: ${chain}` } } };
    if (req.query.get('key') !== null && req.query.get('key') !== 'good') return { status: 402, json: { data: null, context: { code: 402, error: 'Invalid API key' } } };
    const step = STEP[chain];
    const blockAt = (h) => ({ id: h, hash: `00${h}`.padEnd(64, 'f'), date: fmt(h * step).slice(0, 10), time: fmt(h * step), size: 1500000, transaction_count: 3000 + (h % 7), difficulty: 1e14, guessed_miner: h % 2 ? 'Foundry USA' : 'AntPool', version: 536870912, merkle_root: 'ab'.repeat(32), nonce: 12345, bits: 386000000, weight: 3990000, input_count: 7000, output_count: 9000, input_total: 1e12, input_total_usd: 9e8, output_total: 1e12, output_total_usd: 9e8, fee_total: 1e7, fee_total_usd: 9000, fee_per_kb: 6600, generation: 312500000, generation_usd: 290000, reward: 322500000, reward_usd: 299000, cdd_total: 1000 });
    const best = Math.floor(last / step);
    if (what === 'stats') return { json: { data: { blocks: best + 1, transactions: 1e9, circulation: 1.98e15, blocks_24h: 86400 / step, transactions_24h: 400000, difficulty: 1e14, volume_24h: 5e13, mempool_transactions: 20000, mempool_size: 9e6, mempool_tps: 4.2, mempool_total_fee_usd: 30000, best_block_height: best, best_block_hash: blockAt(best).hash, best_block_time: fmt(best * step), blockchain_size: 6.5e11, average_transaction_fee_24h: 2000, average_transaction_fee_usd_24h: 1.8, median_transaction_fee_24h: 1000, median_transaction_fee_usd_24h: 0.9, hashrate_24h: '800000000000000000000', market_price_usd: 95000, market_price_usd_change_24h_percentage: -1.5, market_cap_usd: 1.9e12, market_dominance_percentage: 57.1, suggested_transaction_fee_per_byte_sat: 3 }, context: { code: 200, state: best } } };
    if (what !== 'blocks') return { status: 404, json: { data: null, context: { code: 404, error: 'Not found' } } };
    const q = req.query.get('q') || '';
    const tm = /time\(([0-9-]+ [0-9:]+)\.\.\)/.exec(q); const im = /id\((\d+)\.\.\)/.exec(q);
    if (!tm || req.query.get('s') !== 'id(asc)') return { status: 400, json: { data: null, context: { code: 400, error: 'test expects a time range and s=id(asc)' } } };
    const limit = Number(req.query.get('limit') || 10);
    if (limit > 100) return { status: 400, json: { data: null, context: { code: 400, error: 'Limit is too big' } } };
    const fromT = Date.parse(`${tm[1].replace(' ', 'T')}Z`) / 1000;
    let h = Math.max(Math.ceil(fromT / step), im ? Number(im[1]) : 0);
    const rows = [];
    for (; h <= best && rows.length < limit; h += 1) rows.push(blockAt(h));
    return { json: { data: rows, context: { code: 200, limit, offset: 0, rows: rows.length, total_rows: best - Math.ceil(fromT / step) + 1, state: best } } };
  };
  const advance = () => { last += 3600; };
  return { handler, advance };
};

module.exports = { createBlockchairApi, ORIGIN };
