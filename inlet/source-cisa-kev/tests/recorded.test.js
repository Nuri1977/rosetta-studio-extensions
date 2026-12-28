'use strict';
// End to end against a recorded CISA KEV feed (tests/recorded/cisaKevApi.js,
// sample data written by hand in the shape of the feed's published schema,
// not captured from the real feed): check, discover, a first sync into a
// DuckDB warehouse, then a new entry and a second sync that keeps only what
// was added since the saved day. Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createCisaKevApi, ORIGIN, PATH } = require('./recorded/cisaKevApi');
const connector = require('../main');

const api = createCisaKevApi();

runRecordedApiSuite({
  name: 'CISA KEV',
  type: 'source-cisa-kev',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { feed_url: `${ORIGIN}${PATH}`, start_date: '2026-12-01' },
  badConfig: { feed_url: `${ORIGIN}/no/such/feed.json` },
  badMessage: /There is no catalog feed at/,
  streams: ['vulnerabilities', 'catalog'],
  first: { vulnerabilities: 3, catalog: 1 },
  second: { vulnerabilities: 2, catalog: 1 },
  after: async ({ warehouse }) => {
    const [v] = await warehouse("SELECT vendor_project, date_added::VARCHAR AS added, due_date::VARCHAR AS due, known_ransomware_campaign_use AS r, cwes FROM raw.vulnerabilities WHERE cve_id = 'CVE-2026-84'");
    assert.deepEqual({ ...v, cwes: JSON.parse(v.cwes) }, { vendor_project: 'Demo Corp', added: '2026-12-27', due: '2027-01-15', r: 'Known', cwes: ['CWE-787'] });
    const [c] = await warehouse('SELECT max(count)::INT AS c, max(catalog_version) AS v FROM raw.catalog');
    assert.deepEqual({ ...c }, { c: 4, v: '2026.12.27' });
  },
});
