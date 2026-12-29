'use strict';
// End to end against recorded BingX answers (tests/recorded/bingxApi.js,
// sample data written by hand in the shape of the BingX public API
// documentation, not captured from the real service): check, discover, a
// first sync of the spot pairs, spot tickers, perpetual contracts and the
// latest 100 trades of two pairs into a DuckDB warehouse, then 12 new trades a
// pair and a second sync that keeps only trades from the last saved time on.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBingxApi, ORIGIN } = require('./recorded/bingxApi');
const connector = require('../main');

const api = createBingxApi(Date.parse(`${new Date().toISOString().slice(0, 16)}:00Z`));

runRecordedApiSuite({
  name: 'BingX',
  type: 'source-bingx',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { symbols: 'btc_usdt, ETH/USDT' },
  badConfig: { symbols: 'NOPE-USDT' },
  badMessage: /NOPE-USDT does not exist/,
  streams: ['symbols', 'tickers', 'contracts', 'trades'],
  first: { symbols: 3, tickers: 3, contracts: 3, trades: 200 },
  second: { symbols: 3, tickers: 3, contracts: 3, trades: 26 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path.endsWith('/ticker/24hr') && /^\d{13}$/.test(r.query.get('timestamp'))), 'sends a millisecond timestamp');
    const [c] = await warehouse("SELECT count(*)::INT AS n FROM raw.trades WHERE symbol = 'BTC-USDT'");
    assert.equal(c.n, 112);
    const [k] = await warehouse("SELECT asset, maker_fee_rate FROM raw.contracts WHERE symbol = 'SOL-USDT'");
    assert.deepEqual({ ...k }, { asset: 'SOL', maker_fee_rate: 0.0002 });
  },
});
