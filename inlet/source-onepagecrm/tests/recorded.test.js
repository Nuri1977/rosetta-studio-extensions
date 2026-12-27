'use strict';
// End to end against recorded OnePageCRM answers (tests/recorded/onepagecrmApi.js,
// sample data written by hand in the shape of OnePageCRM's API v3
// documentation, not captured from a real account): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on
// the way), then a changed and a new contact, and a second sync that asks only
// for changes.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createOnepagecrmApi, ORIGIN } = require('./recorded/onepagecrmApi');
const connector = require('../main');

const api = createOnepagecrmApi();

runRecordedApiSuite({
  name: 'OnePageCRM',
  type: 'source-onepagecrm',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { user_id: ` ${api.user} `, api_key: ` ${api.key} ` },
  badConfig: { user_id: api.user, api_key: 'wrong' },
  badMessage: /OnePageCRM refused the user ID or API key \(Authorization data is invalid\)/,
  streams: ['contacts', 'companies', 'deals', 'actions', 'users'],
  first: { contacts: 205, companies: 1, deals: 3, actions: 1, users: 1 },
  // Changed since the saved cursor (the filter includes it, so the last
  // record comes again); companies and users whole again.
  second: { contacts: 3, companies: 1, deals: 3, actions: 1, users: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v3/contacts.json' && r.query.get('page') === '3' && r.query.get('per_page') === '100'));
    assert.ok(!requests.some((r) => r.path === '/api/v3/contacts.json' && r.query.get('page') === '4'));
    const [c] = await warehouse("SELECT status, company_name AS co, emails->>'$[0].value' AS e FROM raw.contacts WHERE id = 'c1'");
    assert.deepEqual(c, { status: 'Customer', co: 'Example Ltd', e: 'ana1@example.com' });
    assert.equal(await n('SELECT count(*) AS n FROM raw.contacts'), 206);
    assert.equal(await n("SELECT count(*) AS n FROM raw.deals WHERE status = 'won' AND close_date = DATE '2026-12-01'"), 1);
  },
});
