'use strict';
// End to end against recorded Staffbase answers
// (tests/recorded/staffbaseApi.js, sample data written by hand in the shape
// of Staffbase's API documentation, not captured from a real app): check,
// discover, a first sync of every stream into a DuckDB warehouse (with one
// rate limit answer on the way), then a new post and a renamed user and a
// second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createStaffbaseApi, ORIGIN } = require('./recorded/staffbaseApi');
const connector = require('../main');

const api = createStaffbaseApi();

runRecordedApiSuite({
  name: 'Staffbase',
  type: 'source-staffbase',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { token: ` Basic ${api.token} ` },
  badConfig: { token: 'wrong' },
  badMessage: /Staffbase refused the API token \(Invalid token\)/,
  streams: ['users', 'posts', 'channels', 'spaces', 'groups'],
  first: { users: 140, posts: 3, channels: 1, spaces: 1, groups: 1 },
  second: { users: 140, posts: 4, channels: 1, spaces: 1, groups: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/users' && r.query.get('offset') === '100'), 'follows offset');
    const [u] = await warehouse("SELECT email AS e, json_array_length(group_ids) AS g, profile->>'department' AS d FROM raw.users WHERE id = 'u7'");
    assert.deepEqual({ ...u }, { e: 'kim7@co.example', g: 1n, d: 'Ops' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.users WHERE status = 'pending'"), 7);
    assert.equal(await n("SELECT count(*) AS n FROM raw.users WHERE last_name = 'Renamed'"), 1);
  },
});
