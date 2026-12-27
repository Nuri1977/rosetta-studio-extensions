'use strict';
// End to end against recorded Quay answers (tests/recorded/quayApi.js, sample
// data written by hand in the shape of the Quay API v1, not captured from
// quay.io): check, discover, a first sync of every stream into a DuckDB
// warehouse (with one rate limit answer on the way), then a new repository and
// two new log entries, and an incremental sync that reads logs only from the
// day of the last one read.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createQuayApi, ORIGIN } = require('./recorded/quayApi');
const connector = require('../main');

const api = createQuayApi();

runRecordedApiSuite({
  name: 'Quay',
  type: 'source-quay',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { base_url: ` ${ORIGIN}/api/v1/ `, organization: ' https://quay.io/organization/acme ', api_token: ` ${api.token} `, start_date: new Date(Date.now() - 20 * 86400000).toISOString().slice(0, 10) },
  badConfig: { organization: 'acme', api_token: 'wrong' },
  badMessage: /Quay refused the access token \(Invalid OAuth token\)/,
  streams: ['repositories', 'tags', 'members', 'teams', 'robots', 'logs'],
  first: { repositories: 3, tags: 151, members: 2, teams: 2, robots: 1, logs: 130 },
  second: { repositories: 4, tags: 151, members: 2, teams: 2, robots: 1, logs: 3 },
  after: async ({ n, warehouse, requests }) => {
    const logReqs = requests.filter((r) => r.path === '/api/v1/organization/acme/logs');
    assert.match(logReqs[0].query.get('starttime'), /^\d\d\/\d\d\/\d{4}$/);
    assert.equal(logReqs.at(-1).query.get('endtime'), api.mdy(Date.now()));
    assert.equal(await n('SELECT count(*) AS n FROM raw.logs'), 133);
    assert.equal(await n("SELECT count(*) AS n FROM raw.logs WHERE kind = 'change_repo_visibility'"), 1);
    assert.equal(await n("SELECT count(*) AS n FROM raw.logs WHERE performer_name = 'jane'"), 33);
    assert.equal(await n("SELECT count(*) AS n FROM raw.tags WHERE repository = 'app1'"), 150);
    const [t] = await warehouse("SELECT member_count::INTEGER AS m, role FROM raw.teams WHERE name = 'devs'");
    assert.deepEqual({ ...t }, { m: 5, role: 'creator' });
  },
});
