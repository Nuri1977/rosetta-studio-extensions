'use strict';
// End to end against recorded Gravity Forms answers (tests/recorded/gravityFormsApi.js,
// sample data written by hand in the shape of the Gravity Forms REST API v2
// documentation, not captured from a real site): check, discover, a first sync
// of every stream into a DuckDB warehouse (with one rate limit answer on the
// way), then a new entry, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createGravityFormsApi, ORIGIN } = require('./recorded/gravityFormsApi');
const connector = require('../main');

const api = createGravityFormsApi();

runRecordedApiSuite({
  name: 'Gravity Forms',
  type: 'source-gravity-forms',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { site_url: `${ORIGIN}/wp-admin/`, consumer_key: ` ${api.key} `, consumer_secret: ` ${api.secret} `, start_date: '2025-06-01' },
  badConfig: { site_url: ORIGIN, consumer_key: api.key, consumer_secret: 'wrong' },
  badMessage: /Gravity Forms \(www\.example\.com\) refused the key \(Not authorized to access the REST API\.\)/,
  streams: ['forms', 'entries'],
  first: { forms: 3, entries: 225 },
  second: { forms: 3, entries: 26 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/wp-json/gf/v2/entries' && r.query.get('paging[current_page]') === '3'), 'pages with paging[current_page]');
    const [e] = await warehouse("SELECT form_id, is_starred, answers->>'1' AS name, answers->>'3.1' AS opt, strftime(created_at AT TIME ZONE 'UTC', '%Y-%m-%d %H:%M') AS t FROM raw.entries WHERE id = 10");
    assert.deepEqual({ ...e }, { form_id: 1n, is_starred: true, name: 'Ana 10', opt: 'Yes', t: '2025-12-22 10:00' });
    assert.equal(await n('SELECT entries AS n FROM raw.forms WHERE id = 2'), 45);
    assert.equal(await n('SELECT count(*) AS n FROM raw.entries'), 226);
  },
});
