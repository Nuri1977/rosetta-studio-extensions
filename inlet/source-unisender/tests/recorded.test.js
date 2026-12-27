'use strict';
// End to end against recorded Unisender answers (tests/recorded/unisenderApi.js,
// sample data written by hand in the shape of the Unisender API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new and a canceled campaign and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createUnisenderApi, ORIGIN } = require('./recorded/unisenderApi');
const connector = require('../main');

const api = createUnisenderApi();

runRecordedApiSuite({
  name: 'Unisender',
  type: 'source-unisender',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, start_date: '2026-03-02T00:00:00Z' },
  badConfig: { api_key: 'wrong' },
  badMessage: /Unisender refused the request \(AK100310-02: Invalid API key\)/,
  streams: ['lists', 'campaigns', 'messages', 'fields', 'tags'],
  first: { lists: 2, campaigns: 1126, messages: 27, fields: 2, tags: 1 },
  second: { lists: 2, campaigns: 1127, messages: 27, fields: 2, tags: 1 },
  after: async ({ n, requests }) => {
    assert.ok(requests.some((r) => r.path === '/en/api/getCampaigns' && r.query.get('from') === '2026-03-02 00:00:00' && r.query.get('offset') === '1000'), 'pages from the start date');
    assert.equal(await n("SELECT count(*) AS n FROM raw.campaigns WHERE id = 50100 AND status = 'canceled'"), 1);
    assert.equal(await n("SELECT count(*) AS n FROM raw.campaigns WHERE strftime(start_time, '%H') = '00'"), 47);
  },
});
