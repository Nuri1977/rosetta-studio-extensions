'use strict';
// End to end against a recorded INSEE Sirene API 3.11
// (tests/recorded/inseeSireneApi.js, sample data written by hand in the shape
// of the documented API, not captured from the real API): check with a refused
// key, discover, a first sync into a DuckDB warehouse (paging with the cursor),
// then a changed and a new company and a second sync that asks only for
// records processed since the saved time (establishments: nothing new, a 404).
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createInseeSireneApi, ORIGIN, KEY } = require('./recorded/inseeSireneApi');
const connector = require('../main');

const api = createInseeSireneApi();

runRecordedApiSuite({
  name: 'INSEE Sirene',
  type: 'source-insee-sirene',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: KEY, legal_unit_query: 'periode(activitePrincipaleUniteLegale:62.01Z)', establishment_query: 'siren:900000001', start_date: '2026-11-01' },
  badConfig: { api_key: 'wrong' },
  badMessage: /INSEE refused the API key: Invalid API key/,
  streams: ['legal_units', 'establishments', 'updates'],
  first: { legal_units: 3, establishments: 2, updates: 2 },
  second: { legal_units: 3, establishments: 0, updates: 2 },
  after: async ({ warehouse }) => {
    const [u] = await warehouse("SELECT name, main_activity, state, last_processed::VARCHAR AS p FROM raw.legal_units WHERE siren = '900000002' ORDER BY p DESC LIMIT 1");
    assert.deepEqual({ ...u }, { name: 'DEMO CONSEIL ET DATA', main_activity: '62.01Z', state: 'A', p: '2026-12-20 03:00:00+00' });
    const [e] = await warehouse("SELECT street, city, is_head_office FROM raw.establishments WHERE siret = '90000000100015' LIMIT 1");
    assert.deepEqual({ ...e }, { street: '12 RUE DE LA DEMO', city: 'LYON', is_head_office: true });
  },
});
