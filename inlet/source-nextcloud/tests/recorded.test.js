'use strict';
// End to end against recorded Nextcloud answers (tests/recorded/nextcloudApi.js,
// sample data written by hand in the shape of the Nextcloud OCS API, not
// captured from a real server): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// user, a user switched off and a new status, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createNextcloudApi, ORIGIN } = require('./recorded/nextcloudApi');
const connector = require('../main');

const api = createNextcloudApi();

runRecordedApiSuite({
  name: 'Nextcloud',
  type: 'source-nextcloud',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { base_url: ` ${ORIGIN}/index.php/apps/files/ `, username: ` ${api.user} `, app_password: ` ${api.pass} ` },
  badConfig: { base_url: ORIGIN, username: api.user, app_password: 'wrong' },
  badMessage: /Nextcloud refused the user name or app password \(Current user is not logged in\)/,
  streams: ['users', 'groups', 'shares', 'user_statuses'],
  first: { users: 120, groups: 2, shares: 1, user_statuses: 1 },
  second: { users: 121, groups: 2, shares: 1, user_statuses: 2 },
  after: async ({ n, warehouse, requests }) => {
    const offsets = requests.filter((r) => r.path === '/ocs/v2.php/cloud/users/details').map((r) => r.query.get('offset'));
    assert.deepEqual(offsets, ['0', '100', '100', '0', '100']); // one 429 on the way, asked again
    assert.equal(await n('SELECT count(*) AS n FROM raw.users'), 121);
    assert.equal(await n("SELECT count(*) AS n FROM raw.users WHERE NOT enabled AND id = 'user1'"), 1);
    const [u] = await warehouse("SELECT quota_used::INTEGER AS q, strftime(last_login, '%Y-%m-%d %H:%M') AS l FROM raw.users WHERE id = 'user2'");
    assert.deepEqual({ ...u }, { q: 2048, l: '2026-11-01 02:00' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.shares WHERE share_type = 3 AND path = '/Budget.xlsx'"), 1);
  },
});
