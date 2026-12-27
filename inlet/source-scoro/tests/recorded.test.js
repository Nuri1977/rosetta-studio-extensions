'use strict';
// End to end against recorded Scoro answers (tests/recorded/scoroApi.js,
// sample data written by hand in the shape of Scoro's API v2 documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way),
// then a completed task and a new one and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createScoroApi, ORIGIN } = require('./recorded/scoroApi');
const connector = require('../main');

const api = createScoroApi();

runRecordedApiSuite({
  name: 'Scoro',
  type: 'source-scoro',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { company_account_id: 'acme.scoro.com', api_key: ` ${api.key} `, start_date: '2025-01-01' },
  badConfig: { company_account_id: 'acme', api_key: 'wrong' },
  badMessage: /Scoro refused the API key \(Invalid API key\)/,
  streams: ['projects', 'contacts', 'tasks', 'invoices', 'time_entries', 'users'],
  first: { projects: 3, contacts: 4, tasks: 210, invoices: 2, time_entries: 5, users: 2 },
  second: { projects: 1, contacts: 1, tasks: 3, invoices: 1, time_entries: 1, users: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v2/tasks/list' && r.body.page === 3), 'pages with page in the body');
    const [t] = await warehouse('SELECT is_completed AS c, project_id AS p FROM raw.tasks WHERE activity_id = 7');
    assert.deepEqual({ ...t }, { c: true, p: 2n });
    assert.equal(await n('SELECT count(*) AS n FROM raw.tasks'), 211);
    assert.equal(await n("SELECT count(*) AS n FROM raw.contacts WHERE contact_type = 'person'"), 3);
  },
});
