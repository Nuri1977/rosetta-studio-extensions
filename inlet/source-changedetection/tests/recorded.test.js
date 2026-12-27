'use strict';
// End to end against recorded changedetection.io answers
// (tests/recorded/changedetectionApi.js, sample data written by hand in the
// shape of its API documentation, not captured from a real server): check,
// discover, a first sync of every stream into a DuckDB warehouse (with one
// rate limit answer on the way), then a new watch and new changes, and a
// second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createChangedetectionApi, ORIGIN } = require('./recorded/changedetectionApi');
const connector = require('../main');

const api = createChangedetectionApi();

runRecordedApiSuite({
  name: 'Changedetection.io',
  type: 'source-changedetection',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/`, api_key: ` ${api.key} ` },
  badConfig: { url: ORIGIN, api_key: 'wrong' },
  badMessage: /changedetection\.io refused the API key \(Invalid access - API key invalid\.\)/,
  streams: ['watches', 'tags', 'watch_history', 'system_info'],
  first: { watches: 2, tags: 1, watch_history: 2, system_info: 1 },
  second: { watches: 3, tags: 1, watch_history: 4, system_info: 1 },
  after: async ({ warehouse }) => {
    const [w] = await warehouse(`SELECT title, last_error, strftime(last_changed, '%Y-%m-%d %H:%M') AS c FROM raw.watches WHERE uuid = '${api.id(1)}'`);
    assert.deepEqual(w, { title: 'Prices', last_error: null, c: '2026-10-01 08:05' });
    const [e] = await warehouse(`SELECT last_error FROM raw.watches WHERE uuid = '${api.id(2)}'`);
    assert.deepEqual(e, { last_error: 'Got 404' });
    const [h] = await warehouse(`SELECT COUNT(*)::INTEGER AS n, MAX(snapshot) AS last FROM raw.watch_history WHERE watch_uuid = '${api.id(1)}'`);
    assert.deepEqual(h, { n: 3, last: `/datastore/${api.id(1)}/c.txt` });
    const [s] = await warehouse('SELECT version, watch_count::INTEGER AS n FROM raw.system_info');
    assert.deepEqual(s, { version: '0.47.03', n: 3 });
  },
});
