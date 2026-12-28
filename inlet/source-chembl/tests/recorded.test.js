'use strict';
// End to end against recorded ChEMBL answers (tests/recorded/chemblApi.js,
// sample data written by hand in the shape of the ChEMBL web services
// documentation, not captured from the real API): check, discover, a first
// sync of every stream into a DuckDB warehouse over pages of two, then a new
// activity and a second sync. Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createChemblApi, ORIGIN } = require('./recorded/chemblApi');
const connector = require('../main');

const api = createChemblApi();

runRecordedApiSuite({
  name: 'ChEMBL',
  type: 'source-chembl',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { targets: 'chembl1, CHEMBL2', approved_drugs: true },
  badConfig: { targets: 'EGFR' },
  badMessage: /A ChEMBL target id is CHEMBL and digits/,
  streams: ['targets', 'activities', 'assays', 'mechanisms', 'approved_drugs'],
  first: { targets: 2, activities: 4, assays: 2, mechanisms: 1, approved_drugs: 2 },
  second: { targets: 2, activities: 5, assays: 2, mechanisms: 1, approved_drugs: 2 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.query.get('offset') === '2' && r.query.get('target_chembl_id') === 'CHEMBL1'), 'follows the next page');
    const [a] = await warehouse('SELECT standard_value, pchembl_value, molecule_pref_name FROM raw.activities WHERE activity_id = 1');
    assert.deepEqual({ ...a }, { standard_value: 12.5, pchembl_value: 7.9, molecule_pref_name: 'DEMOTINIB' });
    const [d] = await warehouse("SELECT max_phase, full_mwt, first_approval, oral FROM raw.approved_drugs WHERE molecule_chembl_id = 'CHEMBL801'");
    assert.deepEqual({ ...d }, { max_phase: 4, full_mwt: 180.16, first_approval: 2000n, oral: true });
  },
});
