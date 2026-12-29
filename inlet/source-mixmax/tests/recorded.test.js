'use strict';
// End to end against recorded Mixmax answers (tests/recorded/mixmaxApi.js,
// sample data written by hand in the shape of Mixmax's API reference, not
// captured from a real account): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// unsubscribe and an edited sequence and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createMixmaxApi, ORIGIN } = require('./recorded/mixmaxApi');
const connector = require('../main');

const api = createMixmaxApi();

runRecordedApiSuite({
  name: 'Mixmax',
  type: 'source-mixmax',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.key} ` },
  badConfig: { api_token: 'wrong' },
  badMessage: /Mixmax refused the API token \(Invalid API token\)/,
  streams: ['sequences', 'templates', 'unsubscribes'],
  first: { sequences: 130, templates: 12, unsubscribes: 340 },
  second: { sequences: 130, templates: 12, unsubscribes: 341 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/unsubscribes' && r.query.get('next')), 'follows the next cursor');
    const [t] = await warehouse("SELECT is_inline AS i, strftime(saved_at, '%Y-%m-%d %H:%M') AS s FROM raw.templates WHERE name = 'Template 11'");
    assert.deepEqual({ ...t }, { i: true, s: '2026-01-01 00:22' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.sequences WHERE name = 'Sequence 2, renamed'"), 1);
    assert.equal(await n('SELECT count(*) AS n FROM raw.unsubscribes WHERE sequence_id IS NOT NULL'), 114);
  },
});
