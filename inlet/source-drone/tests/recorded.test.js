'use strict';
// End to end against recorded Drone answers (tests/recorded/droneApi.js, sample
// data written by hand in the shape of Drone's API documentation, not captured
// from a real server): check, discover, a first sync of every stream into a
// DuckDB warehouse (with one rate limit answer on the way), then a new build
// and repository, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createDroneApi, ORIGIN } = require('./recorded/droneApi');
const connector = require('../main');

const api = createDroneApi();

runRecordedApiSuite({
  name: 'Drone CI',
  type: 'source-drone',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { server_url: `${ORIGIN}/`, token: ` ${api.key} ` },
  badConfig: { server_url: ORIGIN, token: 'wrong' },
  badMessage: /Drone refused the token \(Unauthorized\)/,
  streams: ['repos', 'builds', 'crons'],
  first: { repos: 3, builds: 102, crons: 1 },
  // No changed-since filter, so every stream is read whole again.
  second: { repos: 4, builds: 103, crons: 1 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/repos/acme/api/builds' && r.query.get('page') === '2'));
    assert.ok(!requests.some((r) => r.path.startsWith('/api/repos/acme/old/')));
    const [b] = await warehouse("SELECT status, message, CAST(epoch(started) AS BIGINT) AS s FROM raw.builds WHERE id = 1007");
    assert.deepEqual(b, { status: 'failure', message: 'Commit 7', s: 1790025200n });
    const [c] = await warehouse('SELECT name, expr, branch FROM raw.crons');
    assert.deepEqual(c, { name: 'nightly', expr: '0 0 0 * * *', branch: 'main' });
  },
});
