'use strict';
// End to end against recorded Mailshake answers (tests/recorded/mailshakeApi.js,
// sample data written by hand in the shape of Mailshake's API documentation,
// not captured from a real team): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new open and an edited campaign and a second sync that asks only for
// activity since the saved time (less a day).
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createMailshakeApi, ORIGIN } = require('./recorded/mailshakeApi');
const connector = require('../main');

const api = createMailshakeApi();

runRecordedApiSuite({
  name: 'Mailshake',
  type: 'source-mailshake',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, start_date: '2025-12-01' },
  badConfig: { api_key: 'wrong' },
  badMessage: /Mailshake refused the API key \(Invalid API key\)/,
  streams: ['campaigns', 'opens', 'clicks', 'replies'],
  first: { campaigns: 3, opens: 160, clicks: 30, replies: 8 },
  second: { campaigns: 3, opens: 5, clicks: 2, replies: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/2017-04-01/activity/opens' && r.query.get('since') === '2026-02-08 18:00:00'), 'asks for opens since the saved time less a day');
    const [o] = await warehouse("SELECT recipient_email AS e, campaign_id AS c, is_duplicate AS d FROM raw.opens WHERE id = 1004");
    assert.deepEqual({ ...o }, { e: 'lead4@example.com', c: 12n, d: true });
    assert.equal(await n('SELECT count(*) AS n FROM raw.opens'), 161);
    assert.equal(await n("SELECT count(*) AS n FROM raw.campaigns WHERE title = 'Outreach 1, renamed'"), 1);
    assert.equal(await n("SELECT count(*) AS n FROM raw.replies WHERE type = 'out-of-office'"), 1);
  },
});
