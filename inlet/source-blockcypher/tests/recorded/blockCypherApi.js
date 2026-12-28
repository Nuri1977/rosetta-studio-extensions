'use strict';
// Recorded BlockCypher API for the tests, written by hand in the shape of the
// documented API (blockcypher.com/dev/bitcoin: chain endpoint, address
// endpoint with txrefs, limit, before and after, address balance endpoint);
// NOT captured from the real API. The addresses, hashes and amounts in it are
// made up.

const ORIGIN = 'https://api.blockcypher.com';
const A = 'bc1qdemoaddress0000000000000000000000aaaa';
const B = 'bc1qdemoaddress0000000000000000000000bbbb';
const ref = (h, n, value, out = true) => ({ tx_hash: `${String(h).padStart(8, '0')}${'ab'.repeat(28)}`, block_height: h, tx_input_n: out ? -1 : 0, tx_output_n: out ? n : -1, value, ref_balance: 100000 + value, spent: false, confirmations: 900000 - h, confirmed: `2026-12-${String(10 + (h % 10)).padStart(2, '0')}T10:00:00Z`, double_spend: false });

const createBlockCypherApi = () => {
  let height = 899999;
  const txs = { [A]: [ref(899990, 0, 50000), ref(899995, 1, 25000, false), ref(899997, 0, 1200)], [B]: [ref(899991, 2, 700000)] };
  const handler = (req) => {
    const P = '/v1/btc/main';
    if (!req.path.startsWith(P)) return { status: 404, json: { error: 'Not found' } };
    if (req.query.get('token') && req.query.get('token') !== 'demo-token') return { status: 401, json: { error: 'Token demo not found.' } };
    const rest = req.path.slice(P.length);
    if (rest === '') return { json: { name: 'BTC.main', height, hash: `0000${'00'.repeat(30)}`, time: '2026-12-27T11:50:00.123Z', latest_url: `${ORIGIN}${P}/blocks/x`, previous_hash: `0000${'11'.repeat(30)}`, peer_count: 250, unconfirmed_count: 3500, high_fee_per_kb: 20000, medium_fee_per_kb: 10000, low_fee_per_kb: 5000, last_fork_height: 880000 } };
    const m = rest.match(/^\/addrs\/(\w+)(\/balance)?$/);
    if (!m || !txs[m[1]]) return { status: 404, json: { error: 'Address not found.' } };
    const all = txs[m[1]];
    const sum = { address: m[1], total_received: all.reduce((s, t) => s + (t.tx_output_n >= 0 ? t.value : 0), 0), total_sent: all.reduce((s, t) => s + (t.tx_input_n >= 0 ? t.value : 0), 0), balance: 51200, unconfirmed_balance: 0, final_balance: 51200, n_tx: all.length, unconfirmed_n_tx: 0, final_n_tx: all.length };
    if (m[2]) return { json: sum };
    const after = Number(req.query.get('after') || -1); const before = req.query.get('before') ? Number(req.query.get('before')) : Infinity;
    const limit = Math.min(2, Number(req.query.get('limit'))); // a small page, so the test pages
    const list = all.filter((t) => t.block_height > after && t.block_height < before).sort((a, b) => b.block_height - a.block_height);
    return { json: { ...sum, tx_url: `${ORIGIN}${P}/txs/`, txrefs: list.slice(0, limit), hasMore: list.length > limit } };
  };
  return { handler, advance: () => { height = 900010; txs[A].push(ref(900003, 0, 3300)); txs[B].push(ref(900008, 0, 1000, false)); } };
};

module.exports = { createBlockCypherApi, ORIGIN, A, B };
