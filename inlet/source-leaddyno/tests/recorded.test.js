'use strict';
// End to end against recorded LeadDyno answers (tests/recorded/leaddynoApi.js,
// sample data written by hand in the shape of LeadDyno's API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new and a cancelled purchase, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createLeaddynoApi, ORIGIN } = require('./recorded/leaddynoApi');
const connector = require('../main');

const api = createLeaddynoApi();

runRecordedApiSuite({
  name: 'LeadDyno',
  type: 'source-leaddyno',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { private_key: ` ${api.key} ` },
  badConfig: { private_key: 'wrong' },
  badMessage: /LeadDyno refused the private key \(Invalid key\)/,
  streams: ['affiliates', 'leads', 'purchases'],
  first: { affiliates: 140, leads: 90, purchases: 25 },
  second: { affiliates: 140, leads: 90, purchases: 26 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/affiliates' && r.query.get('page') === '2'), 'pages with page');
    const [p] = await warehouse('SELECT cancelled, purchase_amount AS a, lead_email AS l, affiliate_id AS f FROM raw.purchases WHERE id = 801');
    assert.deepEqual({ ...p }, { cancelled: true, a: 49.5, l: 'lead1@mail.example', f: 2n });
    assert.equal(await n('SELECT count(*) AS n FROM raw.affiliates WHERE pending_approval'), 20);
  },
});
