'use strict';
// End to end against recorded Transistor answers (tests/recorded/transistorApi.js,
// sample data written by hand in the shape of Transistor's API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new episode and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createTransistorApi, ORIGIN } = require('./recorded/transistorApi');
const connector = require('../main');

const api = createTransistorApi();

runRecordedApiSuite({
  name: 'Transistor',
  type: 'source-transistor',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.token} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /Transistor refused the API key \(Unauthorized\)/,
  streams: ['shows', 'episodes', 'subscribers', 'show_downloads'],
  first: { shows: 2, episodes: 110, subscribers: 1, show_downloads: 28 },
  // No changed-since filter, so every stream is read whole again.
  second: { shows: 2, episodes: 111, subscribers: 1, show_downloads: 28 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/episodes' && r.query.get('pagination[page]') === '3'));
    assert.ok(!requests.some((r) => r.path === '/v1/episodes' && r.query.get('pagination[page]') === '4'));
    assert.ok(!requests.some((r) => r.path === '/v1/subscribers' && r.query.get('show_id') === '1'));
    const [e] = await warehouse("SELECT show_id AS s, status, duration AS d FROM raw.episodes WHERE id = '510'");
    assert.deepEqual({ ...e, d: Number(e.d) }, { s: '1', status: 'draft', d: 1810 });
    assert.equal(await n("SELECT count(*) AS n FROM raw.show_downloads WHERE show_id = '2'"), 14);
  },
});
