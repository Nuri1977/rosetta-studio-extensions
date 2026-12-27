'use strict';
// End to end against recorded TOPdesk answers (tests/recorded/topdeskApi.js,
// sample data written by hand in the shape of TOPdesk's API documentation,
// not captured from a real environment): check, discover, a first sync of
// every stream into a DuckDB warehouse (with one rate limit answer and an
// empty 204 answer on the way), then a new and a changed incident and an
// incremental sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createTopdeskApi, ORIGIN } = require('./recorded/topdeskApi');
const connector = require('../main');

const api = createTopdeskApi();

runRecordedApiSuite({
  name: 'TOPdesk',
  type: 'source-topdesk',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: ' https://acme.topdesk.net/tas/api/ ', login_name: ` ${api.user} `, app_password: ` ${api.key} ` },
  badConfig: { url: 'https://acme.topdesk.net', login_name: api.user, app_password: 'wrong' },
  badMessage: /TOPdesk refused the login name or application password \(Authentication failed\)/,
  streams: ['incidents', 'persons', 'operators', 'branches'],
  first: { incidents: 1003, persons: 200, operators: 2, branches: 1 },
  // Incidents changed from an hour before the last one read: the last one
  // again, the new one and the changed one; the rest whole.
  second: { incidents: 3, persons: 200, operators: 2, branches: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/tas/api/incidents' && r.query.get('pageStart') === '1000'));
    assert.ok(requests.some((r) => r.path === '/tas/api/persons' && r.query.get('start') === '200'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.incidents'), 1004);
    assert.equal(await n('SELECT count(*) AS n FROM raw.persons WHERE id IS NULL'), 0);
    const [i] = await warehouse("SELECT status, category_name AS c, caller_branch_name AS b, priority_name AS p, year(creation_date) > 2000 AS t FROM raw.incidents WHERE id = 'inc-1'");
    assert.deepEqual({ ...i }, { status: 'secondLine', c: 'Hardware', b: 'Skopje', p: null, t: true });
    const [o] = await warehouse("SELECT login_name AS l, department_name AS d FROM raw.operators WHERE id = 'o-1'");
    assert.deepEqual({ ...o }, { l: 'op1', d: 'Finance' });
  },
});
