'use strict';
// Recorded Blockfrost Cardano API for the tests, written by hand in the shape
// of the Blockfrost API documentation (docs.blockfrost.io); NOT captured from
// the real API. Every pool, address and figure in it is made up.
//
// The project ID goes in the project_id header on
// cardano-<network>.blockfrost.io/api/v0. Lists page with count (up to 100) and
// page (from 1) and answer a bare list; amounts are strings in lovelace. Errors
// answer { status_code, error, message }: 403 for a bad project ID.

const ORIGIN = 'https://cardano-preprod.blockfrost.io';
const ADDR = 'addr_test1qpw0djgj0x59ngrjvqthn7enhvruxnsavsw5th63la3mjel3tkc974sr23jmlzgq5zda4gtv8k9cy38756r9y3qgmkqqjz6aa7';

const createBlockfrostApi = () => {
  let calls = 0;
  let extra = 0;
  const handler = (req) => {
    if (req.headers.project_id !== 'preprodKey') return { status: 403, json: { status_code: 403, error: 'Forbidden', message: 'Invalid project token.' } };
    calls += 1;
    if (calls === 3) return { status: 429, json: { status_code: 429, error: 'Project Over Limit', message: 'Usage is over limit.' } };
    const q = req.query;
    const page = Number(q.get('page') || 1);
    if (req.path === '/api/v0/network') return { json: { supply: { max: '45000000000000000', total: '32890715183299160', circulating: '32412601976210393', locked: '125006953355', treasury: '98635632000000', reserves: '46635632000000' }, stake: { live: '23204950463991654', active: '22210233523456321' } } };
    if (req.path === '/api/v0/epochs/0/next') {
      const all = 104 + extra;
      const n = Math.max(0, Math.min(100, all - (page - 1) * 100));
      return { json: Array.from({ length: n }, (_, i) => { const e = (page - 1) * 100 + i + 1; const st = 1654041600 + e * 432000; return { epoch: e, start_time: st, end_time: st + 432000, first_block_time: st + 20, last_block_time: st + 431980, block_count: 21600, tx_count: 17856 + e, output: '7849943934049314', fees: '4203312194', active_stake: e < 2 ? null : '784953934049314' }; }) };
    }
    if (req.path === '/api/v0/pools/extended') {
      if (page > 1) return { json: [] };
      return { json: [{ pool_id: 'pool19u64770wqp6s95gkajc8udheske5e6ljmpq33awxk326zjaza0q', hex: '2f355f79ee007502d116ecb07e36f985b34cebf2d84118f5c6b455a1', active_stake: '1541200000', live_stake: '1541400000', live_saturation: 0.0119, blocks_minted: 211 + extra, declared_pledge: '5000000000', margin_cost: 0.15, fixed_cost: '340000000', metadata: { url: 'https://example.com/pool.json', hash: 'abc', ticker: 'NUTZ', name: 'Nutz Pool', description: 'A pool', homepage: 'https://example.com' } }, { pool_id: 'pool1z22x50lqsrwent6en0llzzs9e577rx7n3mv9kfw7udwa2rf42fa', hex: '1294d4ffe080dd99af599bfff10a05cd3de19bd38ed85b25dee35dd5', active_stake: '0', live_stake: '0', live_saturation: 0, blocks_minted: 0, declared_pledge: '100000000', margin_cost: 0.02, fixed_cost: '340000000', metadata: null }] };
    }
    if (req.path === `/api/v0/addresses/${ADDR}`) return { json: { address: ADDR, amount: [{ unit: 'lovelace', quantity: String(42000000 + extra) }, { unit: 'b0d07d45fe9514f80213f4020e5a61241458be626841cde717cb38a74e7574636f696e', quantity: '12' }], stake_address: 'stake_test1uqehkck0lajq8gr28t9uxnuvgcqrc6070x3k9r8048z8y5gssrtvn', type: 'shelley', script: false } };
    return { status: 404, json: { status_code: 404, error: 'Not Found', message: 'The requested component has not been found.' } };
  };
  return { handler, advance: () => { extra = 1; } };
};

module.exports = { createBlockfrostApi, ORIGIN, ADDR };
