'use strict';
// End to end against recorded TrackJS answers (tests/recorded/trackjsApi.js,
// sample data written by hand in the shape of TrackJS's Data API docs, not
// captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one busy answer on the way), then a
// new error and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createTrackjsApi, ORIGIN } = require('./recorded/trackjsApi');
const connector = require('../main');

const api = createTrackjsApi();

runRecordedApiSuite({
  name: 'TrackJS',
  type: 'source-trackjs',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { customer_id: ` ${api.customer} `, api_key: ` ${api.key} `, start_date: '2026-12-01' },
  badConfig: { customer_id: api.customer, api_key: 'wrong' },
  badMessage: /TrackJS refused the API key/,
  streams: ['errors', 'error_messages', 'error_urls'],
  first: { errors: 3, error_messages: 2, error_urls: 2 },
  // The newest error seen is read again (startDate is inclusive), then the new one.
  second: { errors: 2, error_messages: 2, error_urls: 3 },
  after: async ({ warehouse }) => {
    const [m] = await warehouse("SELECT count::INTEGER AS count FROM raw.error_messages WHERE key = 'Script error.'");
    assert.deepEqual(m, { count: 2 });
    const [n] = await warehouse('SELECT count(*)::INTEGER AS n FROM raw.errors');
    assert.deepEqual(n, { n: 4 });
  },
});
