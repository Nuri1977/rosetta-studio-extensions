'use strict';
// End to end against recorded Northpass answers (tests/recorded/northpassApi.js,
// sample data written by hand in the shape of Northpass' API reference, not
// captured from a real academy): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// and an edited person and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createNorthpassApi, ORIGIN } = require('./recorded/northpassApi');
const connector = require('../main');

const api = createNorthpassApi();

runRecordedApiSuite({
  name: 'Northpass',
  type: 'source-northpass',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /Northpass refused the API key \(Invalid API key\)/,
  streams: ['people', 'courses', 'groups', 'learning_paths'],
  first: { people: 230, courses: 7, groups: 3, learning_paths: 2 },
  second: { people: 231, courses: 7, groups: 3, learning_paths: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v2/people' && r.query.get('page') === '3'), 'follows the next links');
    const [p] = await warehouse("SELECT registration_status AS r, school_id AS s, json_array_length(groups) AS g FROM raw.people WHERE email = 'learner1@example.com'");
    assert.deepEqual({ ...p }, { r: 'registered', s: 'd0000000-0000-4000-8000-000000000001', g: 1n });
    assert.equal(await n("SELECT count(*) AS n FROM raw.people WHERE full_name = 'Learner 1, renamed'"), 1);
    assert.equal(await n("SELECT count(*) AS n FROM raw.courses WHERE status = 'draft'"), 1);
    assert.equal(await n('SELECT count(*) AS n FROM raw.learning_paths WHERE credential_id IS NOT NULL'), 1);
  },
});
