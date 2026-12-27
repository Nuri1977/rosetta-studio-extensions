'use strict';
// End to end against recorded Graylog answers (tests/recorded/graylogApi.js,
// sample data written by hand in the shape of Graylog's API documentation,
// not captured from a real server): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new event and user, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createGraylogApi, ORIGIN } = require('./recorded/graylogApi');
const connector = require('../main');

const api = createGraylogApi();

runRecordedApiSuite({
  name: 'Graylog',
  type: 'source-graylog',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/api/`, api_token: ` ${api.key} `, start_date: '2026-09-01' },
  badConfig: { url: ORIGIN, api_token: 'wrong' },
  badMessage: /Graylog refused the API token/,
  streams: ['streams', 'index_sets', 'inputs', 'users', 'views', 'event_definitions', 'events'],
  first: { streams: 1, index_sets: 1, inputs: 1, users: 1, views: 101, event_definitions: 1, events: 101 },
  // Events are searched from the saved time on (that event again, plus the new one); the rest is read whole.
  second: { streams: 1, index_sets: 1, inputs: 1, users: 2, views: 101, event_definitions: 1, events: 2 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/events/search' && r.body && r.body.page === 2));
    assert.ok(requests.some((r) => r.path === '/api/views' && r.query.get('page') === '2'));
    const [e] = await warehouse("SELECT message, priority::INTEGER AS priority, alert, key_tuple FROM raw.events WHERE id = '01J00000000000000000000005'");
    assert.deepEqual({ ...e, key_tuple: JSON.parse(e.key_tuple) }, { message: 'Failed logins: 5', priority: 2, alert: true, key_tuple: ['admin'] });
    const [n] = await warehouse('SELECT COUNT(*)::INTEGER AS n FROM raw.events');
    assert.equal(n.n, 102);
  },
});
