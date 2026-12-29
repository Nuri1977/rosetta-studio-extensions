'use strict';
// Recorded Esplora API for the tests, written by hand in the shape of the
// documented API (github.com/Blockstream/esplora/blob/master/API.md: /blocks and
// /blocks/:start_height (10 blocks, newest first), /address/:address,
// /address/:address/txs (newest first, unconfirmed ones first) and
// /address/:address/txs/chain/:last_seen_txid (25 a page)); NOT captured from
// the real service. The hashes and amounts are made up.

const ORIGIN = 'https://blockstream.info';
const T0 = Date.UTC(2026, 11, 20) / 1000;
const ADDR = 'bc1qtestaddress0000000000000000000000000';
const hex = (n, w = 64) => n.toString(16).padStart(w, '0');

const createBlockstreamEsploraApi = () => {
  const blocks = [];
  const addBlock = () => { const h = 900000 + blocks.length; blocks.push({ id: hex(h), height: h, version: 536870912, timestamp: T0 + blocks.length * 1800, tx_count: 3000, size: 1500000, weight: 3990000, merkle_root: hex(h + 7), previousblockhash: hex(h - 1), mediantime: T0 + blocks.length * 1800 - 3000, nonce: 12345, bits: 386089497, difficulty: 109780000000000 }); };
  for (let i = 0; i < 25; i += 1) addBlock();
  const txs = [];
  const addTx = (confirmed, time) => { const i = txs.length; txs.unshift({ txid: hex(5000 + i), version: 2, locktime: 0, vin: [{ txid: hex(1), vout: 0, prevout: { value: 20000 } }], vout: [{ scriptpubkey_address: ADDR, value: 10000 + i }], size: 225, weight: 573, fee: 450, status: confirmed ? { confirmed: true, block_height: 900000 + i, block_hash: hex(900000 + i), block_time: time } : { confirmed: false } }); };
  for (let i = 0; i < 30; i += 1) addTx(true, T0 + i * 3600);
  addTx(false);
  const handler = (req) => {
    let m = req.path.match(/^\/api\/blocks\/?(\d*)$/);
    if (m) { const tip = blocks.length - 1; const start = m[1] === '' ? blocks[tip].height : Number(m[1]); return { json: blocks.filter((b) => b.height <= start).reverse().slice(0, 10) }; }
    m = req.path.match(/^\/api\/address\/([A-Za-z0-9]+)$/);
    if (m) { if (m[1] !== ADDR) return { status: 400, text: 'Invalid Bitcoin address' }; const conf = txs.filter((t) => t.status.confirmed); return { json: { address: ADDR, chain_stats: { funded_txo_count: conf.length, funded_txo_sum: 400000, spent_txo_count: 5, spent_txo_sum: 150000, tx_count: conf.length }, mempool_stats: { funded_txo_count: 1, funded_txo_sum: 10030, spent_txo_count: 0, spent_txo_sum: 0, tx_count: 1 } } }; }
    m = req.path.match(/^\/api\/address\/([A-Za-z0-9]+)\/txs(?:\/chain\/([0-9a-f]+))?$/);
    if (m) {
      if (m[1] !== ADDR) return { status: 400, text: 'Invalid Bitcoin address' };
      const conf = txs.filter((t) => t.status.confirmed);
      if (!m[2]) return { json: [...txs.filter((t) => !t.status.confirmed), ...conf.slice(0, 25)] };
      const i = conf.findIndex((t) => t.txid === m[2]);
      return i < 0 ? { status: 400, text: 'Transaction not found' } : { json: conf.slice(i + 1, i + 26) };
    }
    return { status: 404, text: 'Not found' };
  };
  return { handler, ADDR, advance: () => { addBlock(); addTx(true, T0 + 40 * 3600); } };
};

module.exports = { createBlockstreamEsploraApi, ORIGIN, ADDR };
