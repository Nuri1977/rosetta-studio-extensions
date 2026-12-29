'use strict';
// End to end against recorded Pushbullet answers (tests/recorded/pushbulletApi.js,
// sample data written by hand in the shape of Pushbullet's API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a dismissed push, a new push and a renamed device, and an incremental sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createPushbulletApi, ORIGIN } = require('./recorded/pushbulletApi');
const connector = require('../main');

const api = createPushbulletApi();

runRecordedApiSuite({
  name: 'Pushbullet',
  type: 'source-pushbullet',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { access_token: ` ${api.key} ` },
  badConfig: { access_token: 'wrong' },
  badMessage: /Pushbullet refused the access token \(Access token is missing or invalid\.\)/,
  streams: ['pushes', 'devices', 'chats', 'subscriptions'],
  pick: (s) => (s === 'pushes' ? { syncMode: 'incremental', destinationSyncMode: 'append_dedup', cursorField: ['modified'] } : undefined),
  first: { pushes: 1240, devices: 6, chats: 14, subscriptions: 3 },
  second: { pushes: 2, devices: 6, chats: 14, subscriptions: 3 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v2/pushes' && r.query.get('cursor') === '1000' && r.query.get('limit') === '500'), 'pages with cursor');
    assert.ok(requests.some((r) => r.path === '/v2/pushes' && Number(r.query.get('modified_after')) > 1767220000), 'reads changed pushes with modified_after');
    const [p] = await warehouse("SELECT dismissed, sender_email FROM raw.pushes WHERE iden = 'ujpah1'");
    assert.deepEqual({ ...p }, { dismissed: true, sender_email: 'ana@mail.example' });
    const [d] = await warehouse("SELECT nickname, has_sms, app_version FROM raw.devices WHERE iden = 'ujdev1'");
    assert.deepEqual({ ...d }, { nickname: 'Renamed', has_sms: true, app_version: 8623n });
    assert.equal(await n('SELECT count(*) AS n FROM raw.pushes'), 1241);
  },
});
