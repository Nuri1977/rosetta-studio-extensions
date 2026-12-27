'use strict';
// End to end against recorded Accelo answers (tests/recorded/acceloApi.js,
// sample data written by hand in the shape of Accelo's API documentation,
// not captured from a real account): check (with a token for a service
// application), discover, a first sync of every stream into a DuckDB
// warehouse (with one rate limit answer on the way), then a new and a
// renamed company and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createAcceloApi, ORIGIN } = require('./recorded/acceloApi');
const connector = require('../main');

const api = createAcceloApi();

runRecordedApiSuite({
  name: 'Accelo',
  type: 'source-accelo',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { deployment: ' https://ACME.accelo.com/ ', client_id: ` ${api.clientId} `, client_secret: api.clientSecret },
  badConfig: { deployment: 'acme', client_id: api.clientId, client_secret: 'wrong' },
  badMessage: /Accelo refused the application for acme \(Client authentication failed\)/,
  streams: ['companies', 'contacts', 'jobs', 'issues', 'staff'],
  first: { companies: 230, contacts: 40, jobs: 12, issues: 25, staff: 2 },
  second: { companies: 231, contacts: 40, jobs: 12, issues: 25, staff: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v0/companies' && r.query.get('_page') === '2' && r.query.get('_fields') === '_ALL'), 'pages through the companies from page 0');
    const [c] = await warehouse("SELECT name AS n, standing AS s, strftime(date_created, '%Y-%m-%d %H:%M') AS d FROM raw.companies WHERE id = 106");
    assert.deepEqual({ ...c }, { n: 'Client 6, renamed', s: 'active', d: '2026-01-01 06:00' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.companies WHERE standing = 'inactive'"), 26);
    assert.equal(await n('SELECT count(*) AS n FROM raw.issues WHERE date_closed IS NOT NULL'), 7);
  },
});
