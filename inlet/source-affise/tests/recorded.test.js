'use strict';
// End to end against recorded Affise answers (tests/recorded/affiseApi.js,
// sample data written by hand in the shape of the Affise API 3.0
// documentation, not captured from a real network): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on
// the way), then a new and a declined conversion, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createAffiseApi, ORIGIN } = require('./recorded/affiseApi');
const connector = require('../main');

const api = createAffiseApi();

runRecordedApiSuite({
  name: 'Affise',
  type: 'source-affise',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_domain: ' https://api-acme.affise.com/ ', api_key: ` ${api.key} `, start_date: '2026-10-01' },
  badConfig: { api_domain: 'api-acme.affise.com', api_key: 'wrong' },
  badMessage: /Affise refused the API key \(Not authorized\)/,
  streams: ['offers', 'partners', 'conversions'],
  first: { offers: 130, partners: 20, conversions: 150 },
  second: { offers: 130, partners: 20, conversions: 16 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/3.0/offers' && r.query.get('page') === '2'), 'pages with page');
    const [c] = await warehouse("SELECT status, offer_id AS o, partner_id AS p, created_at AS t FROM raw.conversions WHERE id = 'cv149'");
    assert.deepEqual({ ...c }, { status: 'declined', o: 20n, p: 10n, t: '2026-10-19 15:00:00' });
    assert.equal(await n('SELECT count(*) AS n FROM raw.conversions'), 151);
  },
});
