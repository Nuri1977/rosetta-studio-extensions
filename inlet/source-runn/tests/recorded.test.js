'use strict';
// End to end against recorded Runn answers (tests/recorded/runnApi.js, sample
// data written by hand in the shape of Runn's API v1 reference, not captured
// from a real account): check, discover, a first sync of every stream into a
// DuckDB warehouse (with one rate limit answer on the way), then a new person
// and a changed assignment, and an incremental sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createRunnApi, ORIGIN } = require('./recorded/runnApi');
const connector = require('../main');

const api = createRunnApi();

runRecordedApiSuite({
  name: 'Runn',
  type: 'source-runn',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.key} ` },
  badConfig: { api_token: 'wrong' },
  badMessage: /Runn refused the API token \(Invalid API token\)/,
  streams: ['people', 'projects', 'assignments', 'clients', 'roles'],
  first: { people: 260, projects: 3, assignments: 4, clients: 2, roles: 2 },
  // Changed from an hour before the last one read: the last person again and
  // the new one, the last project again, the last assignment again and the
  // changed one; clients and roles whole.
  second: { people: 2, projects: 1, assignments: 2, clients: 2, roles: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/people' && r.query.get('cursor')));
    assert.ok(requests.some((r) => r.path === '/people' && /T\d{2}:\d{2}:\d{2}Z$/.test(r.query.get('modifiedAfter') || '')));
    assert.equal(await n('SELECT count(*) AS n FROM raw.people'), 261);
    const [a] = await warehouse('SELECT minutes_per_day::INT AS m, CAST(start_date AS VARCHAR) AS s FROM raw.assignments WHERE id = 2');
    assert.deepEqual({ ...a }, { m: 480, s: '2026-12-01' });
    const [p] = await warehouse('SELECT pricing_model AS p, budget::INT AS b FROM raw.projects WHERE id = 1');
    assert.deepEqual({ ...p }, { p: 'tm', b: 10000 });
  },
});
