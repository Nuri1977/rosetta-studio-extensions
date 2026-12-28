'use strict';
// End to end against recorded NVD answers (tests/recorded/nvdApi.js, sample
// data written by hand in the shape of the NVD CVE API 2.0 documentation, not
// captured from the real API): check, discover, a first sync of both streams
// into a DuckDB warehouse, then a changed and a new CVE and a second sync that
// starts at the saved change time. Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createNvdApi, ORIGIN } = require('./recorded/nvdApi');
const connector = require('../main');

const api = createNvdApi();

runRecordedApiSuite({
  name: 'NVD',
  type: 'source-nvd',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: 'demo-key', start_date: '2026-12-01' },
  badConfig: { api_key: 'bad' },
  badMessage: /NVD refused the request; check the API key/,
  streams: ['cves', 'cve_history'],
  first: { cves: 3, cve_history: 2 },
  second: { cves: 3, cve_history: 2 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.filter((r) => r.headers.apikey !== 'bad').every((r) => r.headers.apikey === 'demo-key'), 'sends the key in the apiKey header');
    assert.ok(requests.some((r) => r.query.get('lastModStartDate') === '2026-12-20T12:00:00.000Z'), 'goes on from the saved change time');
    const [c] = await warehouse("SELECT vuln_status, cvss_v31_score, cvss_v31_severity, description, cisa_action_due::VARCHAR AS due FROM raw.cves WHERE id = 'CVE-2026-91'");
    assert.deepEqual({ ...c }, { vuln_status: 'Analyzed', cvss_v31_score: 9.8, cvss_v31_severity: 'CRITICAL', description: 'A made-up flaw number 1.', due: '2026-12-23' });
    const [m] = await warehouse("SELECT vuln_status FROM raw.cves WHERE id = 'CVE-2026-92' ORDER BY last_modified DESC LIMIT 1");
    assert.equal(m.vuln_status, 'Modified');
  },
});
