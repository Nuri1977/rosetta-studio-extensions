'use strict';
// End to end against recorded Miniflux answers (tests/recorded/minifluxApi.js,
// sample data written by hand in the shape of Miniflux's API documentation, not
// captured from a real server): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a read
// and starred entry and a new one, and an incremental sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createMinifluxApi, ORIGIN } = require('./recorded/minifluxApi');
const connector = require('../main');

const api = createMinifluxApi();

runRecordedApiSuite({
  name: 'Miniflux',
  type: 'source-miniflux',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.token} `, server_url: `${ORIGIN}/v1/` },
  badConfig: { api_key: 'wrong', server_url: ORIGIN },
  badMessage: /Miniflux refused the API key \(Access Unauthorized\)/,
  streams: ['categories', 'feeds', 'entries'],
  first: { categories: 2, feeds: 3, entries: 120 },
  // Entries changed since the saved cursor; the rest whole.
  second: { categories: 2, feeds: 3, entries: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/entries' && r.query.get('offset') === '100'));
    assert.ok(requests.some((r) => r.path === '/v1/entries' && r.query.get('changed_after')));
    const [e] = await warehouse('SELECT status, starred FROM raw.entries WHERE id = 5');
    assert.deepEqual({ ...e }, { status: 'read', starred: true });
    assert.equal(await n("SELECT count(*) AS n FROM raw.feeds WHERE category_title = 'Tech'"), 2);
    assert.equal(await n('SELECT count(*) AS n FROM raw.entries'), 121);
  },
});
