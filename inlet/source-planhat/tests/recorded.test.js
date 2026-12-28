'use strict';
// End to end against recorded Planhat answers (tests/recorded/planhatApi.js,
// sample data written by hand in the shape of Planhat's API documentation, not
// captured from a real account): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// company and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createPlanhatApi, ORIGIN } = require('./recorded/planhatApi');
const connector = require('../main');

const api = createPlanhatApi();

runRecordedApiSuite({
  name: 'Planhat',
  type: 'source-planhat',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.key} ` },
  badConfig: { api_token: 'wrong' },
  badMessage: /Planhat refused the API token \(Invalid token\)/,
  streams: ['companies', 'endusers', 'licenses', 'users'],
  first: { companies: 1050, endusers: 1, licenses: 1, users: 1 },
  // No incremental reads: every stream is read whole again, with the new company.
  second: { companies: 1051, endusers: 1, licenses: 1, users: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/companies' && r.query.get('offset') === '1000' && r.query.get('sort') === '_id'));
    assert.equal(await n("SELECT count(*) AS n FROM raw.companies WHERE status = 'lost'"), 1);
    const [c] = await warehouse("SELECT health AS h, arr, json_extract_string(custom, '$.Segment') AS s, json_extract_string(domains, '$[0]') AS d FROM raw.companies WHERE external_id = 'ext-1'");
    assert.deepEqual({ ...c }, { h: 7.5, arr: 12012, s: 'Mid', d: 'company1.example' });
    const [l] = await warehouse("SELECT product, auto_renews AS a, json_extract(notice_period, '$.value')::INT AS np FROM raw.licenses WHERE external_id = 'lic-1'");
    assert.deepEqual({ ...l }, { product: 'Platform', a: true, np: 3 });
  },
});
