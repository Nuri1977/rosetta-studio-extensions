'use strict';
// End to end against recorded ProdPad answers (tests/recorded/prodpadApi.js,
// sample data written by hand in the shape of the ProdPad API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new idea and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createProdpadApi, ORIGIN } = require('./recorded/prodpadApi');
const connector = require('../main');

const api = createProdpadApi();

runRecordedApiSuite({
  name: 'ProdPad',
  type: 'source-prodpad',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /ProdPad refused the API key \(Invalid API key\)/,
  streams: ['ideas', 'contacts', 'companies'],
  first: { ideas: 215, contacts: 2, companies: 1 },
  // Every stream is read whole again, with the new idea.
  second: { ideas: 216, contacts: 2, companies: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/ideas' && r.query.get('page') === '3'));
    assert.equal(await n("SELECT count(*) AS n FROM raw.ideas WHERE state = 'archived'"), 54);
    const [r] = await warehouse("SELECT company_name AS c, job_role AS j FROM raw.contacts WHERE id = 'c1a2b3'");
    assert.deepEqual({ ...r }, { c: 'Acme Ltd', j: 'Product manager' });
  },
});
