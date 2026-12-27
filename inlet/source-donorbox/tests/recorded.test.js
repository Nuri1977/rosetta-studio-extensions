'use strict';
// End to end against recorded Donorbox answers (tests/recorded/donorboxApi.js,
// sample data written by hand in the shape of Donorbox's API documentation,
// not captured from a real organization): check, discover, a first sync of
// every stream into a DuckDB warehouse (with one rate limit answer on the
// way), then a new donation and a renamed campaign and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createDonorboxApi, ORIGIN } = require('./recorded/donorboxApi');
const connector = require('../main');

const api = createDonorboxApi();

runRecordedApiSuite({
  name: 'Donorbox',
  type: 'source-donorbox',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { email: ` ${api.email} `, api_key: ` ${api.key} `, start_date: '2026-01-01' },
  badConfig: { email: api.email, api_key: 'wrong' },
  badMessage: /Donorbox refused the email or API key \(You need to sign in/,
  streams: ['campaigns', 'donations', 'donors', 'plans', 'events', 'tickets'],
  first: { campaigns: 2, donations: 250, donors: 130, plans: 3, events: 1, tickets: 2 },
  second: { campaigns: 2, donations: 2, donors: 130, plans: 3, events: 1, tickets: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/donors' && r.query.get('page') === '2'), 'follows pages');
    assert.ok(requests.some((r) => r.path === '/api/v1/donations' && r.query.get('date_from') === '2026-01-11'), 'reads donations from the saved date');
    const [d] = await warehouse("SELECT campaign_name AS c, donor_id AS d, converted_net_amount AS a, plan_id AS p FROM raw.donations WHERE id = 1005");
    assert.deepEqual({ ...d }, { c: 'Campaign 2', d: 6n, a: 9.41, p: 301n });
    assert.equal(await n("SELECT count(*) AS n FROM raw.campaigns WHERE name = 'Campaign 1, renamed'"), 1);
    assert.equal(await n('SELECT count(*) AS n FROM raw.donations'), 251);
  },
});
