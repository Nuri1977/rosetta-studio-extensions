'use strict';
// End to end against recorded Airship answers (tests/recorded/airshipApi.js,
// sample data written by hand in the shape of Airship's API reference, not
// captured from a real project): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// channel, an opt-out and a changed list, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createAirshipApi, ORIGIN } = require('./recorded/airshipApi');
const connector = require('../main');

const api = createAirshipApi();

runRecordedApiSuite({
  name: 'Airship',
  type: 'source-airship',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { data_center: 'eu', app_key: ` ${api.key} `, master_secret: ` ${api.secret} ` },
  badConfig: { data_center: 'eu', app_key: api.key, master_secret: 'wrong' },
  badMessage: /Airship refused the app key and master secret \(Unauthorized\)/,
  streams: ['channels', 'named_users', 'segments', 'lists'],
  first: { channels: 2400, named_users: 130, segments: 11, lists: 5 },
  second: { channels: 2401, named_users: 130, segments: 11, lists: 5 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/channels' && r.query.get('start') === '2000'), 'follows next_page');
    const [c] = await warehouse("SELECT opt_in, device_type, named_user_id FROM raw.channels WHERE channel_id = '9c36e8c7-5a73-47c0-9716-000000000001'");
    assert.deepEqual({ ...c }, { opt_in: false, device_type: 'ios', named_user_id: 'user-1' });
    const [s] = await warehouse("SELECT creation_date FROM raw.segments WHERE id = 'seg-1'");
    assert.ok(s.creation_date, 'segment times read from milliseconds');
    assert.equal(await n('SELECT count(*) AS n FROM raw.channels'), 2401);
  },
});
