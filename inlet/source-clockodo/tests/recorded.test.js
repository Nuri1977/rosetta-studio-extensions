'use strict';
// End to end against recorded Clockodo answers (tests/recorded/clockodoApi.js,
// sample data written by hand in the shape of Clockodo's API documentation, not
// captured from a real company): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// time entry and an incremental sync that reads the last 30 days again.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createClockodoApi, ORIGIN } = require('./recorded/clockodoApi');
const connector = require('../main');

const api = createClockodoApi();

runRecordedApiSuite({
  name: 'Clockodo',
  type: 'source-clockodo',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { email: ` ${api.email} `, api_key: api.key },
  badConfig: { email: api.email, api_key: 'wrong' },
  badMessage: /Clockodo refused the email or API key \(Authentication failed\)/,
  streams: ['customers', 'projects', 'services', 'users', 'entries'],
  first: { customers: 2, projects: 1, services: 1, users: 1, entries: 215 },
  // Entries from 30 days before the saved cursor: the recent one and the new one.
  second: { customers: 2, projects: 1, services: 1, users: 1, entries: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v2/entries' && r.query.get('page') === '3'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.entries'), 216);
    const [r] = await warehouse('SELECT name AS n, budget_money AS b FROM raw.projects');
    assert.deepEqual({ ...r }, { n: 'Website', b: 5000 });
  },
});
