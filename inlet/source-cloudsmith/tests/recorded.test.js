'use strict';
// End to end against recorded Cloudsmith answers (tests/recorded/cloudsmithApi.js,
// sample data written by hand in the shape of Cloudsmith's API documentation,
// not captured from a real workspace): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new package and a new team, and an incremental sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createCloudsmithApi, ORIGIN } = require('./recorded/cloudsmithApi');
const connector = require('../main');

const api = createCloudsmithApi();

runRecordedApiSuite({
  name: 'Cloudsmith',
  type: 'source-cloudsmith',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, workspace: ' ~acme ' },
  badConfig: { api_key: 'wrong', workspace: 'acme' },
  badMessage: /Cloudsmith refused the API key \(Invalid API key\.\)/,
  streams: ['repositories', 'packages', 'members', 'teams'],
  first: { repositories: 2, packages: 133, members: 2, teams: 1 },
  // Packages from the saved upload time on (the newest one again, and the new one); the rest are full refreshes.
  second: { repositories: 2, packages: 2, members: 2, teams: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/packages/acme/npm-internal/' && r.query.get('page') === '2'));
    assert.ok(requests.some((r) => r.path === '/v1/packages/acme/docker-prod/' && /^uploaded:>/.test(r.query.get('query') || '')));
    const [p] = await warehouse("SELECT format, is_quarantined, status_str FROM raw.packages WHERE slug_perm = 'dk2'");
    assert.deepEqual(p, { format: 'docker', is_quarantined: true, status_str: 'Quarantined' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.packages WHERE slug_perm = 'dk9'"), 1);
  },
});
