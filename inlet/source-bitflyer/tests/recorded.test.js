'use strict';
// End to end against a recorded bitFlyer API (tests/recorded/bitflyerApi.js,
// sample data written by hand in the shape of the documented API, not
// captured from the real service): check, discover, a first sync into a
// DuckDB warehouse that pages back through 503 executions, then a new
// execution and a second sync that pages back only to the saved time.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBitflyerApi, ORIGIN } = require('./recorded/bitflyerApi');
const connector = require('../main');

const api = createBitflyerApi();

runRecordedApiSuite({
  name: 'bitFlyer',
  type: 'source-bitflyer',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { products: 'btc_jpy', start_date: '2026-12-27' },
  streams: ['markets', 'tickers', 'executions', 'board_states'],
  first: { markets: 3, tickers: 1, executions: 503, board_states: 1 },
  second: { markets: 3, tickers: 1, executions: 2, board_states: 1 },
  after: async ({ warehouse, requests }) => {
    const rows = await warehouse("SELECT count(*)::INTEGER AS n, max(id)::INTEGER AS top FROM raw.executions");
    assert.deepEqual(rows[0], { n: 504, top: 39288000 });
    const t = await warehouse("SELECT timestamp::VARCHAR AS ts FROM raw.tickers");
    assert.match(t[0].ts, /^2026-12-27 10:05:00\.12/);
    assert.ok(requests.some((r) => r.path === '/v1/getexecutions' && r.query.get('before') === '39287004'));
  },
});
