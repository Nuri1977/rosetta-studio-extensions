'use strict';
// End to end against recorded Site24x7 and Zoho accounts answers
// (tests/recorded/site24x7Api.js, sample data written by hand in the shape of
// Site24x7's API documentation, not captured from a real account): check, a
// refused refresh token, discover, a first sync of every stream into a DuckDB
// warehouse (with one busy answer on the way), then a new monitor and a
// changed status and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSite24x7Api } = require('./recorded/site24x7Api');
const connector = require('../main');
const hooks = require('../hooks');

const api = createSite24x7Api();
hooks.forgetAccessTokens();
const config = { data_center: 'us', client_id: ` ${api.clientId} `, client_secret: api.clientSecret, refresh_token: api.refreshToken };

runRecordedApiSuite({
  name: 'Site24x7',
  type: 'source-site24x7',
  connector,
  api: { origins: { 'https://accounts.zoho.com': api.token, 'https://www.site24x7.com': api.api }, advance: api.advance },
  config,
  badConfig: { ...config, refresh_token: '1000.wrong' },
  badMessage: /Zoho refused the sign-in: invalid_code/,
  streams: ['monitors', 'monitor_groups', 'current_status', 'maintenance', 'notification_profiles', 'location_profiles', 'users', 'user_groups'],
  first: { monitors: 3, monitor_groups: 1, current_status: 3, maintenance: 1, notification_profiles: 1, location_profiles: 1, users: 1, user_groups: 1 },
  second: { monitors: 4, monitor_groups: 1, current_status: 4, maintenance: 1, notification_profiles: 1, location_profiles: 1, users: 1, user_groups: 1 },
  after: async ({ warehouse }) => {
    const rows = await warehouse('SELECT monitor_id, status FROM raw.current_status ORDER BY monitor_id');
    assert.deepEqual(rows.map((r) => Number(r.status)), [1, 1, 5, 1]);
    const [m] = await warehouse("SELECT type, state FROM raw.monitors WHERE monitor_id = 'm3'");
    assert.deepEqual([m.type, Number(m.state)], ['SERVER', 5]);
  },
});
