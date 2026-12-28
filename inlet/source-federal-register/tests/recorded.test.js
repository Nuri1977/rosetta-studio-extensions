'use strict';
// End to end against recorded Federal Register answers
// (tests/recorded/federal-registerApi.js, sample data written by hand in the
// shape of the Federal Register API documentation, not captured from the real
// service): check, discover, a first sync of every stream into a DuckDB
// warehouse (with one rate limit answer on the way), then a new document and a
// second, incremental sync. The documents are built around today, so the
// windows are the same whenever the test runs.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createFederalRegisterApi, ORIGIN } = require('./recorded/federal-registerApi');
const connector = require('../main');

const DAY = 86400000;
const today = Date.parse(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`);
const api = createFederalRegisterApi(today);

runRecordedApiSuite({
  name: 'Federal Register',
  type: 'source-federal-register',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { agencies: 'Environmental-Protection-Agency', document_types: 'rule, prorule', start_date: new Date(today - 45 * DAY).toISOString().slice(0, 10) },
  streams: ['documents', 'agencies', 'public_inspection_current'],
  first: { documents: 2600, agencies: 6, public_inspection_current: 4 },
  second: { documents: 69, agencies: 6, public_inspection_current: 4 },
  after: async ({ n, warehouse, requests }) => {
    const docs = requests.filter((r) => r.path === '/api/v1/documents.json' && r.query.get('per_page') === '1000');
    assert.ok(docs.some((r) => r.query.get('page') === '2'), 'follows next_page_url');
    assert.ok(docs.every((r) => r.query.getAll('conditions[type][]').join() === 'RULE,PRORULE' && r.query.getAll('fields[]').includes('significant')), 'sends the types and fields as lists');
    assert.equal(await n('SELECT count(*) AS n FROM raw.documents'), 2601);
    const [d] = await warehouse("SELECT start_page, significant, agencies, agency_slugs, docket_ids FROM raw.documents WHERE document_number = '2026-00008'");
    assert.deepEqual({ ...d, agencies: JSON.parse(d.agencies), agency_slugs: JSON.parse(d.agency_slugs), docket_ids: JSON.parse(d.docket_ids) }, { start_page: 8n, significant: true, agencies: ['Environmental Protection Agency'], agency_slugs: ['environmental-protection-agency'], docket_ids: ['EPA-HQ-OAR-8'] });
  },
});
