'use strict';
// End to end against recorded Outseta answers (tests/recorded/outsetaApi.js,
// sample data written by hand in the shape of Outseta's API documentation, not
// captured from a real account): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// person and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createOutsetaApi, ORIGIN } = require('./recorded/outsetaApi');
const connector = require('../main');

const api = createOutsetaApi();

runRecordedApiSuite({
  name: 'Outseta',
  type: 'source-outseta',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { subdomain: 'https://acme.outseta.com/', api_key: ` ${api.key} `, secret_key: api.secret },
  badConfig: { subdomain: 'acme', api_key: api.key, secret_key: 'wrong' },
  badMessage: /Outseta refused the API key \(Authorization has been denied for this request\.\)/,
  streams: ['people', 'accounts', 'deals', 'plans'],
  first: { people: 215, accounts: 2, deals: 1, plans: 1 },
  // Every stream is read whole again, with the new person.
  second: { people: 216, accounts: 2, deals: 1, plans: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/crm/people' && r.query.get('offset') === '200'));
    assert.equal(await n("SELECT count(*) AS n FROM raw.people WHERE account_uid = 'L9nqYEmZ'"), 108);
    const [r] = await warehouse("SELECT plan_uid AS p, created AS c FROM raw.accounts WHERE NOT is_demo");
    assert.deepEqual({ ...r }, { p: 'wQXrBxWK', c: '2026-01-02T10:00:00' });
  },
});
