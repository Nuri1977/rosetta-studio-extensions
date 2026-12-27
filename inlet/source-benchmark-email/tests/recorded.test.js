'use strict';
// End to end against recorded Benchmark Email answers
// (tests/recorded/benchmarkApi.js, sample data written by hand in the shape of
// Benchmark Email's API v3 documentation, not captured from a real account):
// check, discover, a first sync of every stream into a DuckDB warehouse (with
// one rate limit answer on the way), then a new contact and a sent draft and a
// second full sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBenchmarkApi, ORIGIN } = require('./recorded/benchmarkApi');
const connector = require('../main');

const api = createBenchmarkApi();

runRecordedApiSuite({
  name: 'Benchmark Email',
  type: 'source-benchmark-email',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.token} ` },
  badConfig: { api_token: 'wrong' },
  badMessage: /Benchmark Email refused the API key \(Invalid AuthToken\)/,
  streams: ['lists', 'contacts', 'emails'],
  first: { lists: 2, contacts: 272, emails: 7 },
  second: { lists: 2, contacts: 273, emails: 7 },
  after: async ({ n, warehouse }) => {
    assert.equal(await n("SELECT count(*) AS n FROM raw.emails WHERE status_text = 'Sent'"), 6);
    assert.equal(await n("SELECT count(*) AS n FROM raw.contacts WHERE list_id = '502'"), 13);
    const [c] = await warehouse("SELECT email AS e, created_date AS d FROM raw.contacts WHERE id = '9030'");
    assert.deepEqual({ ...c }, { e: 'c30@example.com', d: '2026-04-03 09:30:00' });
  },
});
