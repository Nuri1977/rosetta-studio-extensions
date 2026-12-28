'use strict';
// End to end against recorded Regulations.gov answers
// (tests/recorded/regulations-govApi.js, sample data written by hand in the
// shape of the Regulations.gov API v4 documentation, not captured from the
// real service): check, discover, a first sync of three weeks of one
// agency's documents (more than one page in a week), comments and dockets
// into a DuckDB warehouse, then two changed documents and a new comment and
// a second sync from where the first stopped.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createRegulationsGovApi, ORIGIN, KEY } = require('./recorded/regulations-govApi');
const connector = require('../main');

const today = Date.parse(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`);
const api = createRegulationsGovApi(today);

runRecordedApiSuite({
  name: 'Regulations.gov',
  type: 'source-regulations-gov',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: KEY, agency_id: 'epa', start_date: new Date(today - 21 * 86400000).toISOString().slice(0, 10) },
  badConfig: { api_key: 'nope' },
  badMessage: /40 letters and digits/,
  streams: ['documents', 'comments', 'dockets'],
  first: { documents: 270, comments: 60, dockets: 12 },
  second: { documents: 5, comments: 2, dockets: 1 }, // an hour back: the last three documents again, plus the two changed
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v4/documents' && r.query.get('page[number]') === '2' && r.query.get('filter[agencyId]') === 'EPA' && /^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/.test(r.query.get('filter[lastModifiedDate][ge]'))), 'filters by agency and time, and reads a second page');
    assert.equal(await n('SELECT count(*) AS n FROM raw.documents'), 270);
    const [d] = await warehouse("SELECT document_type, fr_doc_num, open_for_comment, withdrawn, docket_id FROM raw.documents WHERE id = 'EPA-HQ-OAR-2026-0001-0021'");
    assert.deepEqual({ ...d }, { document_type: 'Proposed Rule', fr_doc_num: '2026-10021', open_for_comment: true, withdrawn: false, docket_id: 'EPA-HQ-OAR-2026-0001' });
    const [c] = await warehouse("SELECT withdrawn FROM raw.comments WHERE id = 'EPA-HQ-OAR-2026-0001-C7'");
    assert.equal(c.withdrawn, true);
  },
});
