'use strict';
// End to end against recorded Mastodon answers (tests/recorded/mastodonApi.js,
// sample data written by hand in the shape of Mastodon's API documentation,
// not captured from a real server): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new post and an edited one, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createMastodonApi, ORIGIN } = require('./recorded/mastodonApi');
const connector = require('../main');

const api = createMastodonApi();
const all = { account: 1, statuses: 55, followers: 90, following: 30, favourites: 12, bookmarks: 5, notifications: 20, lists: 1 };

runRecordedApiSuite({
  name: 'Mastodon',
  type: 'source-mastodon',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { access_token: ` ${api.token} `, server_url: `${ORIGIN}/` },
  badConfig: { access_token: 'wrong', server_url: ORIGIN },
  badMessage: /Mastodon refused the access token \(The access token is invalid\)/,
  streams: Object.keys(all),
  first: all,
  // Every stream is read whole again.
  second: { ...all, statuses: 56 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/accounts/1/statuses' && r.query.get('max_id')));
    assert.ok(requests.some((r) => r.path === '/api/v1/accounts/1/followers' && r.query.get('max_id')));
    const [s] = await warehouse("SELECT favourites_count, account_acct, application_name FROM raw.statuses WHERE id = '1001'");
    assert.deepEqual({ ...s, favourites_count: Number(s.favourites_count) }, { favourites_count: 9, account_acct: 'ana', application_name: 'Web' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.notifications WHERE type = 'favourite' AND status_id IS NOT NULL"), 10);
    assert.equal(await n('SELECT count(*) AS n FROM raw.statuses'), 56);
  },
});
