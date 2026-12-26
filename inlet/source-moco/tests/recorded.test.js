'use strict';
// End to end against recorded MOCO answers (tests/recorded/mocoApi.js,
// sample data written by hand in the shape of MOCO's API documentation, not
// captured from a real account): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// activity and a second sync that reads only what changed.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createMocoApi, ORIGIN } = require('./recorded/mocoApi');
const connector = require('../main');

const api = createMocoApi();

runRecordedApiSuite({
  name: 'MOCO',
  type: 'source-moco',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { domain: ' https://ACME.mocoapp.com/ ', api_key: ` ${api.key} ` },
  badConfig: { domain: 'acme', api_key: 'wrong' },
  badMessage: /MOCO refused the API key \(Unauthorized\)/,
  streams: ['companies', 'contacts', 'projects', 'users', 'activities', 'invoices', 'deals'],
  first: { companies: 1, contacts: 1, projects: 1, users: 1, activities: 150, invoices: 1, deals: 1 },
  second: { companies: 0, contacts: 0, projects: 0, users: 1, activities: 1, invoices: 0, deals: 0 },
  after: async ({ n, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/activities' && r.query.get('page') === '2'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.activities WHERE project_id = 3 AND user_id = 9'), 151);
  },
});
