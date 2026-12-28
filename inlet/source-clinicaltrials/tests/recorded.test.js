'use strict';
// End to end against recorded ClinicalTrials.gov answers
// (tests/recorded/clinicaltrialsApi.js, sample data written by hand in the
// shape of the ClinicalTrials.gov API v2 documentation, not captured from the
// real service): check, discover, a first sync of every stream into a DuckDB
// warehouse (with one rate limit answer on the way), then a new study and a
// second, incremental sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createClinicalTrialsApi, ORIGIN } = require('./recorded/clinicaltrialsApi');
const connector = require('../main');

const api = createClinicalTrialsApi();

runRecordedApiSuite({
  name: 'ClinicalTrials.gov',
  type: 'source-clinicaltrials',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { condition: ' asthma ', start_date: '2025-12-01', page_size: 20 },
  streams: ['studies', 'study_locations', 'study_interventions'],
  first: { studies: 45, study_locations: 72, study_interventions: 90 },
  second: { studies: 4, study_locations: 8, study_interventions: 8 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v2/studies' && r.query.get('pageToken') === 'tok40' && r.query.get('pageSize') === '20'), 'follows nextPageToken');
    assert.ok(requests.every((r) => r.path !== '/api/v2/studies' || r.query.get('query.term') === null), 'leaves out an empty search');
    assert.equal(await n('SELECT count(*) AS n FROM raw.studies'), 46);
    const [s] = await warehouse("SELECT lead_sponsor, enrollment, start_date, phases, has_results FROM raw.studies WHERE nct_id = 'NCT09000003'");
    assert.deepEqual({ ...s, phases: JSON.parse(s.phases) }, { lead_sponsor: 'Sponsor 3', enrollment: 43n, start_date: '2025-03', phases: ['PHASE2'], has_results: true });
    const [l] = await warehouse("SELECT latitude, country FROM raw.study_locations WHERE nct_id = 'NCT09000001' AND city = 'Skopje'");
    assert.deepEqual({ ...l }, { latitude: 41.99, country: 'North Macedonia' });
  },
});
