'use strict';
// End to end against recorded CompanyCam answers
// (tests/recorded/companycamApi.js, sample data written by hand in the shape of
// CompanyCam's API reference, not captured from a real account): check,
// discover, a first sync of every stream into a DuckDB warehouse (with one rate
// limit answer on the way), then a new project and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createCompanycamApi, ORIGIN } = require('./recorded/companycamApi');
const connector = require('../main');

const api = createCompanycamApi();

runRecordedApiSuite({
  name: 'CompanyCam',
  type: 'source-companycam',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { access_token: ` ${api.key} ` },
  badConfig: { access_token: 'wrong' },
  badMessage: /CompanyCam refused the access token \(The access token is invalid\)/,
  streams: ['projects', 'photos', 'users', 'tags'],
  first: { projects: 120, photos: 1, users: 1, tags: 1 },
  // No incremental reads: every stream is read whole again, with the new project.
  second: { projects: 121, photos: 1, users: 1, tags: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v2/projects' && r.query.get('page') === '3'));
    assert.equal(await n("SELECT count(*) AS n FROM raw.projects WHERE status = 'deleted'"), 1);
    const [p] = await warehouse(`SELECT city, latitude, archived, epoch(created_at)::BIGINT AS c FROM raw.projects WHERE id = '50003'`);
    assert.deepEqual({ ...p }, { city: 'Omaha', latitude: 41.25, archived: true, c: BigInt(Date.UTC(2026, 0, 1) / 1000 + 180) });
    const [ph] = await warehouse("SELECT project_id AS p, json_extract_string(uris, '$[0].type') AS u, description FROM raw.photos WHERE id = '700001'");
    assert.deepEqual({ ...ph }, { p: '50001', u: 'original', description: 'Ridge cap' });
  },
});
