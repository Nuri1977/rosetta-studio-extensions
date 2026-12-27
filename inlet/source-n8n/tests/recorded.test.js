'use strict';
// End to end against recorded n8n answers (tests/recorded/n8nApi.js, sample
// data written by hand in the shape of n8n's API reference, not captured from
// a real instance): check, discover, a first sync of every stream into a
// DuckDB warehouse (two pages of executions, with one rate limit answer on the
// way), then a new execution and an activated workflow, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createN8nApi, ORIGIN } = require('./recorded/n8nApi');
const connector = require('../main');

const api = createN8nApi();

runRecordedApiSuite({
  name: 'n8n',
  type: 'source-n8n',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/api/v1/`, api_key: ` ${api.key} ` },
  badConfig: { url: ORIGIN, api_key: 'wrong' },
  badMessage: /n8n refused the API key \(unauthorized\)/,
  streams: ['workflows', 'executions', 'tags', 'users'],
  first: { workflows: 2, executions: 260, tags: 1, users: 1 },
  // Every stream is read whole each time.
  second: { workflows: 2, executions: 261, tags: 1, users: 1 },
  after: async ({ warehouse, n }) => {
    assert.equal(await n("SELECT count(*) AS n FROM raw.executions WHERE status = 'error'"), 52);
    const [w] = await warehouse("SELECT active, tags->0->>'name' AS tag FROM raw.workflows WHERE id = 'wf1'");
    assert.deepEqual(w, { active: true, tag: 'sales' });
    const [u] = await warehouse("SELECT role FROM raw.users WHERE id = 'u-1'");
    assert.deepEqual(u, { role: 'global:owner' });
  },
});
