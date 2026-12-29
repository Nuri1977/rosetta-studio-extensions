'use strict';
// End to end against recorded openFDA answers (tests/recorded/openfdaApi.js,
// sample data written by hand in the shape of the openFDA API documentation,
// not captured from the real service): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer and days with no
// reports on the way), then new reports and a second, incremental sync. The
// reports are built around today, so the windows are the same whenever the
// test runs.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createOpenFdaApi, ORIGIN } = require('./recorded/openfdaApi');
const connector = require('../main');

const DAY = 86400000;
const today = Date.parse(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`);
const api = createOpenFdaApi(today);

runRecordedApiSuite({
  name: 'openFDA',
  type: 'source-openfda',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, start_date: new Date(today - 20 * DAY).toISOString().slice(0, 10) },
  badConfig: { api_key: 'wrong' },
  badMessage: /openFDA refused the API key \(An invalid api_key was supplied/,
  streams: ['drug_enforcement', 'food_enforcement', 'device_enforcement', 'drug_events'],
  first: { drug_enforcement: 1110, food_enforcement: 5, device_enforcement: 3, drug_events: 18 },
  second: { drug_enforcement: 10, food_enforcement: 2, device_enforcement: 3, drug_events: 3 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/drug/enforcement.json' && r.query.get('skip') === '1000' && r.query.get('api_key') === api.key), 'pages with skip and sends the key');
    assert.equal(await n('SELECT count(*) AS n FROM raw.food_enforcement'), 6);
    const [r] = await warehouse("SELECT report_date::VARCHAR AS d, recall_initiation_date::VARCHAR AS i FROM raw.device_enforcement WHERE recall_number = 'Z-1000-2026'");
    assert.deepEqual({ ...r }, { d: new Date(today - 5 * DAY).toISOString().slice(0, 10), i: new Date(today - 25 * DAY).toISOString().slice(0, 10) });
    const [e] = await warehouse("SELECT serious, patient_sex, patient_age, reactions FROM raw.drug_events WHERE safetyreportid = '30000021'");
    assert.deepEqual({ ...e, reactions: JSON.parse(e.reactions) }, { serious: 1n, patient_sex: 2n, patient_age: 61, reactions: ['Nausea', 'Headache'] });
  },
});
