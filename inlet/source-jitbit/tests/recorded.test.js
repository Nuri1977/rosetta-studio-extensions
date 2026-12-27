'use strict';
// End to end against recorded Jitbit Helpdesk answers (tests/recorded/jitbitApi.js,
// sample data written by hand in the shape of Jitbit's API documentation, not
// captured from a real helpdesk): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one busy answer on the way), then a new
// and a closed ticket and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createJitbitApi, ORIGIN } = require('./recorded/jitbitApi');
const connector = require('../main');

const api = createJitbitApi();

runRecordedApiSuite({
  name: 'Jitbit Helpdesk',
  type: 'source-jitbit',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/helpdesk/`, token: ` ${api.token} ` },
  badConfig: { url: `${ORIGIN}/helpdesk`, token: 'wrong' },
  badMessage: /Jitbit refused the API token/,
  streams: ['tickets', 'categories', 'users', 'companies'],
  first: { tickets: 3, categories: 1, users: 2, companies: 1 },
  // Tickets updated from the day of the newest one seen (22 Dec) on.
  second: { tickets: 2, categories: 1, users: 2, companies: 1 },
  after: async ({ warehouse }) => {
    const rows = await warehouse('SELECT issue_id, status, company_name FROM raw.tickets ORDER BY issue_id');
    assert.deepEqual(rows.map((r) => r.status), ['New', 'Closed', 'Closed', 'New']);
    assert.equal(rows[0].company_name, 'Acme');
  },
});
