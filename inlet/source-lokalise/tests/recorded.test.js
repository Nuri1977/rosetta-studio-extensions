'use strict';
// End to end against recorded Lokalise answers (tests/recorded/lokaliseApi.js,
// sample data written by hand in the shape of Lokalise's API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way),
// then a new task and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createLokaliseApi, ORIGIN } = require('./recorded/lokaliseApi');
const connector = require('../main');

const api = createLokaliseApi();

runRecordedApiSuite({
  name: 'Lokalise',
  type: 'source-lokalise',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.token} ` },
  badConfig: { api_token: 'wrong' },
  badMessage: /Lokalise refused the API token \(Invalid `X-Api-Token` header\)/,
  streams: ['projects', 'keys', 'contributors', 'tasks', 'languages'],
  first: { projects: 2, keys: 153, contributors: 2, tasks: 2, languages: 4 },
  // No changed-since filter, so every stream is read whole again.
  second: { projects: 2, keys: 153, contributors: 2, tasks: 3, languages: 4 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api2/projects/1111.aaaa/keys' && r.query.get('page') === '2'));
    const [k] = await warehouse("SELECT key_name_web AS w, is_plural AS p, project_id AS pr FROM raw.keys WHERE key_id = 1005");
    assert.deepEqual(k, { w: 'key.5', p: true, pr: '1111.aaaa' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.tasks WHERE completed_at IS NOT NULL"), 1);
    assert.equal(await n("SELECT count(*) AS n FROM raw.languages WHERE is_rtl"), 1);
  },
});
