'use strict';
// End to end against recorded E-goi answers (tests/recorded/egoiApi.js,
// sample data written by hand in the shape of E-goi's APIv3 documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// two new campaigns and an edited one and a second sync from the saved cursor.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createEgoiApi, ORIGIN } = require('./recorded/egoiApi');
const connector = require('../main');

const api = createEgoiApi();

runRecordedApiSuite({
  name: 'E-goi',
  type: 'source-e-goi',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /E-goi refused the API key \(Invalid or missing Apikey\)/,
  streams: ['lists', 'contacts', 'campaigns', 'tags'],
  first: { lists: 2, contacts: 245, campaigns: 130, tags: 3 },
  second: { lists: 2, contacts: 245, campaigns: 4, tags: 3 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/campaigns' && r.query.get('updated_min') === '2026-06-03 16:40:00'), 'reads from the saved cursor');
    const [c] = await warehouse("SELECT status AS s, strftime(updated, '%Y-%m-%d %H:%M') AS u FROM raw.campaigns WHERE campaign_hash = 'h4'");
    assert.deepEqual({ ...c }, { s: 'archived', u: '2026-06-07 06:00' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.contacts WHERE list_id = 2 AND status = 'unsubscribed'"), 2);
  },
});
