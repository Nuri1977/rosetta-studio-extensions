'use strict';
// End to end against recorded Mattermost answers (tests/recorded/mattermostApi.js,
// sample data written by hand in the shape of the Mattermost REST API v4
// documentation, not captured from a real server): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on
// the way), then a new user and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createMattermostApi, ORIGIN } = require('./recorded/mattermostApi');
const connector = require('../main');

const api = createMattermostApi();

runRecordedApiSuite({
  name: 'Mattermost',
  type: 'source-mattermost',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { server_url: `${ORIGIN}/api/v4/`, access_token: ` ${api.key} ` },
  badConfig: { server_url: ORIGIN, access_token: 'wrong' },
  badMessage: /Mattermost refused the access token \(Invalid or expired session, please login again\.\)/,
  streams: ['users', 'teams', 'channels'],
  first: { users: 415, teams: 2, channels: 3 },
  // Every stream is read whole again, with the new user.
  second: { users: 416, teams: 2, channels: 3 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v4/users' && r.query.get('page') === '2'));
    assert.ok(requests.some((r) => r.path === '/api/v4/teams/team2bbbbbbbbbbbbbbbbbbbbb/channels'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.users WHERE delete_at IS NOT NULL'), 1);
    assert.equal(await n('SELECT count(*) AS n FROM raw.channels WHERE delete_at IS NOT NULL'), 1);
    const [r] = await warehouse("SELECT username AS u, strftime(create_at::TIMESTAMPTZ AT TIME ZONE 'UTC', '%Y-%m-%d') AS d FROM raw.users WHERE id = 'user00000'");
    assert.deepEqual({ ...r }, { u: 'user0', d: '2026-01-01' });
  },
});
