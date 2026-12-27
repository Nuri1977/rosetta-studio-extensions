'use strict';
// End to end against recorded Syncthing answers (tests/recorded/syncthingApi.js,
// sample data written by hand in the shape of Syncthing's REST API
// documentation, not captured from a real instance): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on
// the way), then a new folder and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSyncthingApi, ORIGIN } = require('./recorded/syncthingApi');
const connector = require('../main');

const api = createSyncthingApi();

runRecordedApiSuite({
  name: 'Syncthing',
  type: 'source-syncthing',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/rest/`, api_key: ` ${api.key} ` },
  badConfig: { url: ORIGIN, api_key: 'wrong' },
  badMessage: /Syncthing refused the API key/,
  streams: ['folders', 'devices', 'folder_status', 'connections', 'device_stats', 'folder_stats'],
  first: { folders: 2, devices: 2, folder_status: 2, connections: 1, device_stats: 2, folder_stats: 1 },
  // Every stream is read whole each time.
  second: { folders: 3, devices: 2, folder_status: 3, connections: 1, device_stats: 2, folder_stats: 1 },
  after: async ({ warehouse }) => {
    const [s] = await warehouse("SELECT state, need_files::INTEGER AS n, strftime(state_changed, '%Y-%m-%dT%H:%M:%S') AS t FROM raw.folder_status WHERE folder_id = 'photo-2'");
    assert.deepEqual(s, { state: 'syncing', n: 2, t: '2026-12-20T09:00:00' });
    const [c] = await warehouse("SELECT d.name, c.is_local FROM raw.connections c JOIN raw.devices d USING (device_id)");
    assert.deepEqual(c, { name: 'laptop', is_local: true });
    const [f] = await warehouse("SELECT last_file_name FROM raw.folder_stats WHERE folder_id = 'docs-1'");
    assert.deepEqual(f, { last_file_name: 'notes.txt' });
  },
});
