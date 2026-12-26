'use strict';
// End to end against recorded Nimble answers (tests/recorded/nimbleApi.js,
// sample data written by hand in the shape of the Nimble API documentation, not
// captured from a real account): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// person and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createNimbleApi, ORIGIN } = require('./recorded/nimbleApi');
const connector = require('../main');

const api = createNimbleApi();

runRecordedApiSuite({
  name: 'Nimble',
  type: 'source-nimble',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /Nimble refused the API key \(Invalid access token\)/,
  streams: ['people', 'companies'],
  first: { people: 215, companies: 1 },
  // Every stream is read whole again, with the new person.
  second: { people: 216, companies: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/contacts' && r.query.get('record_type') === 'person' && r.query.get('page') === '3'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.people WHERE last_contacted IS NOT NULL'), 108);
    const [p] = await warehouse("SELECT first_name AS f, email AS e FROM raw.people WHERE id = 'pe00004'");
    assert.deepEqual({ ...p }, { f: 'Sam4', e: 'sam4@example.com' });
    const [c] = await warehouse('SELECT company_name AS c, domain AS d FROM raw.companies');
    assert.deepEqual({ ...c }, { c: 'Acme Ltd', d: 'acme.example.com' });
  },
});
