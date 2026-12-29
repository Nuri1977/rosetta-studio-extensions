'use strict';
// End to end against recorded Ably answers (tests/recorded/ablyApi.js, sample
// data written by hand in the shape of Ably's REST API documentation, not
// captured from a real app): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// hour, a changed hour and busier channels, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createAblyApi, ORIGIN } = require('./recorded/ablyApi');
const connector = require('../main');

const api = createAblyApi();

runRecordedApiSuite({
  name: 'Ably',
  type: 'source-ably',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, start_date: '2025-11-01T00:00:00Z' },
  badConfig: { api_key: 'xVLyHw.recKey:wrong' },
  badMessage: /Ably refused the API key \(Invalid credentials\)/,
  streams: ['stats_hourly', 'stats_daily', 'channels'],
  first: { stats_hourly: 1464, stats_daily: 61, channels: 1150 },
  second: { stats_hourly: 1465, stats_daily: 61, channels: 1149 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/stats' && r.query.get('unit') === 'hour' && r.query.get('start') === String(Date.UTC(2025, 10, 1)) && r.query.get('offset') === '1000'), 'starts at the start date and follows the Link header');
    assert.ok(requests.every((r) => r.headers['x-ably-version'] === '2'), 'asks for protocol version 2');
    const [h] = await warehouse("SELECT messages, in_progress FROM raw.stats_hourly WHERE interval_id = '2026-01-01:00'");
    assert.deepEqual({ ...h }, { messages: 10099, in_progress: '2026-01-01:00:30' });
    const [c] = await warehouse("SELECT connections, is_active FROM raw.channels WHERE channel_id = 'room:1'");
    assert.deepEqual({ ...c }, { connections: 50n, is_active: true });
    assert.equal(await n('SELECT count(*) AS n FROM raw.stats_hourly'), 1465);
  },
});
