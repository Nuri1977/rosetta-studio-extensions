'use strict';
// End to end against recorded NZBGet answers (tests/recorded/nzbgetApi.js,
// sample data written by hand in the shape of NZBGet's API documentation, not
// captured from a real downloader): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one busy answer on the way), then a
// finished download and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createNzbgetApi, ORIGIN } = require('./recorded/nzbgetApi');
const connector = require('../main');

const api = createNzbgetApi();

runRecordedApiSuite({
  name: 'NZBGet',
  type: 'source-nzbget',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/jsonrpc`, username: ` ${api.user} `, password: api.password },
  badConfig: { url: ORIGIN, username: api.user, password: 'wrong' },
  badMessage: /NZBGet refused the username and password/,
  streams: ['status', 'queue', 'history', 'server_volumes'],
  first: { status: 1, queue: 1, history: 2, server_volumes: 2 },
  // Every stream is read whole each time; status is the latest snapshot.
  second: { status: 1, queue: 0, history: 3, server_volumes: 2 },
  after: async ({ warehouse, n }) => {
    assert.equal(await n('SELECT count(*) AS n FROM raw.status'), 1);
    const [h] = await warehouse('SELECT name, status, file_size_mb::INTEGER AS mb FROM raw.history WHERE nzb_id = 11');
    assert.deepEqual(h, { name: 'Sample.Show.S01E01', status: 'SUCCESS/ALL', mb: 1500 });
  },
});
