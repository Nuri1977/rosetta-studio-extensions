'use strict';
// End to end against recorded HighLevel answers (tests/recorded/highLevelApi.js,
// sample data written by hand in the shape of HighLevel's API documentation,
// not captured from a real sub-account): check, discover, a first sync of
// every stream into a DuckDB warehouse (with one rate limit answer on the
// way), then a new contact and a lost deal, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createHighLevelApi, ORIGIN } = require('./recorded/highLevelApi');
const connector = require('../main');

const api = createHighLevelApi();

runRecordedApiSuite({
  name: 'HighLevel',
  type: 'source-highlevel',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { token: ` ${api.key} `, location_id: ` ${api.location} ` },
  badConfig: { token: 'wrong', location_id: api.location },
  badMessage: /HighLevel refused the token for location loc123ABC \(Invalid JWT\)/,
  streams: ['contacts', 'opportunities', 'pipelines', 'pipeline_stages', 'users', 'calendars'],
  first: { contacts: 230, opportunities: 120, pipelines: 2, pipeline_stages: 4, users: 3, calendars: 2 },
  second: { contacts: 231, opportunities: 120, pipelines: 2, pipeline_stages: 4, users: 3, calendars: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/contacts/' && r.query.get('startAfterId') === 'c200'), 'pages with meta.nextPageUrl');
    const [o] = await warehouse("SELECT status, monetary_value, contact_id FROM raw.opportunities WHERE id = 'o1'");
    assert.deepEqual({ ...o }, { status: 'lost', monetary_value: 1001, contact_id: 'c1' });
    const [s] = await warehouse("SELECT pipeline_id, name FROM raw.pipeline_stages WHERE id = 's9'");
    assert.deepEqual({ ...s }, { pipeline_id: 'p2', name: 'Due' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.users WHERE role = 'admin'"), 1);
  },
});
