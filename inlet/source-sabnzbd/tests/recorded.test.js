'use strict';
// End to end against recorded SABnzbd answers (tests/recorded/sabnzbdApi.js,
// sample data written by hand in the shape of the SABnzbd API documentation,
// not captured from a real server): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one busy answer on the way), then a new
// finished download and warning, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSabnzbdApi, ORIGIN } = require('./recorded/sabnzbdApi');
const connector = require('../main');

const api = createSabnzbdApi();

runRecordedApiSuite({
  name: 'SABnzbd',
  type: 'source-sabnzbd',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/`, api_key: ` ${api.key} ` },
  badConfig: { url: ORIGIN, api_key: 'wrong' },
  badMessage: /SABnzbd refused the API key \(API Key Incorrect\)/,
  streams: ['history', 'queue', 'server_stats', 'warnings'],
  first: { history: 101, queue: 1, server_stats: 1, warnings: 1 },
  // History reads newest first and stops at the saved time; the rest is read whole.
  second: { history: 2, queue: 1, server_stats: 1, warnings: 2 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.query.get('mode') === 'history' && r.query.get('start') === '100' && r.query.get('output') === 'json'));
    const [h] = await warehouse("SELECT status, fail_message, strftime(completed, '%Y-%m-%d %H:%M') AS c FROM raw.history WHERE nzo_id = 'SABnzbd_nzo_7'");
    assert.deepEqual(h, { status: 'Failed', fail_message: 'Out of retention', c: '2026-10-01 08:07' });
    const [q] = await warehouse('SELECT percentage, password, mbleft FROM raw.queue');
    assert.deepEqual(q, { percentage: 75, password: true, mbleft: 1024 });
    const [n] = await warehouse('SELECT COUNT(*)::INTEGER AS n FROM raw.history');
    assert.deepEqual(n, { n: 102 });
  },
});
