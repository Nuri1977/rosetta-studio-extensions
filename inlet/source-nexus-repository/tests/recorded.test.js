'use strict';
// End to end against recorded Nexus Repository answers (tests/recorded/nexusApi.js,
// sample data written by hand in the shape of the Nexus REST API v1, not
// captured from a real server): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// component and a task that started running, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createNexusApi, ORIGIN } = require('./recorded/nexusApi');
const connector = require('../main');

const api = createNexusApi();

runRecordedApiSuite({
  name: 'Nexus Repository',
  type: 'source-nexus-repository',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { base_url: ` ${ORIGIN}/service/rest/ `, username: ` ${api.user} `, password: api.pass },
  badConfig: { base_url: ORIGIN, username: api.user, password: 'wrong' },
  badMessage: /Nexus refused the user name or password/,
  streams: ['repositories', 'components', 'assets', 'blob_stores', 'users', 'tasks'],
  first: { repositories: 3, components: 26, assets: 26, blob_stores: 1, users: 1, tasks: 1 },
  second: { repositories: 3, components: 27, assets: 27, blob_stores: 1, users: 1, tasks: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(!requests.some((r) => r.query.get('repository') === 'maven-public'));
    const tokens = requests.filter((r) => r.path === '/service/rest/v1/components' && r.query.get('repository') === 'maven-releases').map((r) => r.query.get('continuationToken'));
    assert.equal(tokens.filter((t) => t === null).length, 2);
    assert.equal(await n('SELECT count(*) AS n FROM raw.components'), 27);
    assert.equal(await n("SELECT count(*) AS n FROM raw.tasks WHERE current_state = 'RUNNING'"), 1);
    const [a] = await warehouse("SELECT file_size::INTEGER AS s, sha1, strftime(last_modified, '%Y-%m-%d %H:%M') AS m FROM raw.assets WHERE id = 'maven-releases-a3'");
    assert.deepEqual({ ...a }, { s: 1003, sha1: 's13', m: '2026-11-01 00:03' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.repositories WHERE remote_url = 'https://registry.npmjs.org'"), 1);
  },
});
