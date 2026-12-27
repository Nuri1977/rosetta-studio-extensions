'use strict';
// End to end against recorded Kutt answers (tests/recorded/kuttApi.js, sample
// data written by hand in the shape of Kutt's API documentation, not captured
// from a real account): check, discover, a first sync of every stream into a
// DuckDB warehouse (with one rate limit answer on the way), then a moved link
// and a new one, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createKuttApi, ORIGIN } = require('./recorded/kuttApi');
const connector = require('../main');

const api = createKuttApi();

runRecordedApiSuite({
  name: 'Kutt',
  type: 'source-kutt',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, base_url: ` ${ORIGIN}/api/v2/ ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /Kutt refused the API key \(API key is not correct\.\)/,
  streams: ['links', 'link_stats', 'domains'],
  first: { links: 53, link_stats: 53, domains: 1 },
  // Every stream is a full refresh, so the second sync reads all again.
  second: { links: 54, link_stats: 54, domains: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v2/links' && r.query.get('skip') === '50'));
    const [l] = await warehouse("SELECT s.total::INTEGER AS total, s.all_time_countries, l.password FROM raw.link_stats s JOIN raw.links l USING (id) WHERE l.address = 'ab1'");
    assert.deepEqual(l, { total: 2, all_time_countries: '[{"name":"MK","value":1}]', password: true });
    assert.equal(await n("SELECT count(*) AS n FROM raw.links WHERE target = 'https://example.com/moved'"), 1);
  },
});
