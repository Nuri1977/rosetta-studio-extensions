'use strict';
// End to end against recorded Langfuse answers (tests/recorded/langfuseApi.js,
// sample data written by hand in the shape of Langfuse's API reference, not
// captured from a real project): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one busy answer on the way), then a new trace
// and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createLangfuseApi, ORIGIN } = require('./recorded/langfuseApi');
const connector = require('../main');

const api = createLangfuseApi();

runRecordedApiSuite({
  name: 'Langfuse',
  type: 'source-langfuse',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { host: `${ORIGIN}/api/public/`, public_key: ` ${api.pk} `, secret_key: api.sk, start_date: '2026-12-01' },
  badConfig: { host: ORIGIN, public_key: api.pk, secret_key: 'wrong' },
  badMessage: /Langfuse refused the keys/,
  streams: ['traces', 'observations', 'sessions', 'scores', 'prompts', 'datasets'],
  first: { traces: 3, observations: 3, sessions: 1, scores: 3, prompts: 1, datasets: 1 },
  // From the newest time seen (read again) on.
  second: { traces: 2, observations: 2, sessions: 2, scores: 2, prompts: 1, datasets: 1 },
  after: async ({ warehouse }) => {
    const rows = await warehouse('SELECT id, total_cost FROM raw.traces ORDER BY timestamp');
    assert.deepEqual(rows.map((r) => r.id), ['trace-1', 'trace-2', 'trace-3', 'trace-4']);
    const [u] = await warehouse("SELECT usage_details->>'total' AS total FROM raw.observations WHERE id = 'obs-1'");
    assert.equal(String(u.total), '160');
  },
});
