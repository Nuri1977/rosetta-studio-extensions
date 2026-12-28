'use strict';
// End to end against recorded NCBI E-utilities answers (tests/recorded/ncbi-eutilsApi.js,
// sample data written by hand in the shape of the E-utilities
// documentation, not captured from the real service): check, discover, a
// first sync of 15 days of PubMed records found by a search (weekly windows,
// ESearch then ESummary in pages of 200), the database's description and PubMed's
// search fields into a DuckDB warehouse, then a new day and a second sync
// that reads from two days before the last entry date.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createNcbiApi, ORIGIN } = require('./recorded/ncbi-eutilsApi');
const connector = require('../main');

const D = 86400000;
const today = Date.parse(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`) - D;
const api = createNcbiApi(today);

runRecordedApiSuite({
  name: 'NCBI E-utilities',
  type: 'source-ncbi-eutils',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { term: 'crispr[tiab]', db: 'PubMed', start_date: new Date(today - 14 * D).toISOString().slice(0, 10), email: 'me@example.com', api_key: 'good' },
  badConfig: { term: 'crispr', db: 'nodb' },
  badMessage: /no database nodb \(Invalid DB name\)/,
  streams: ['records', 'database_info', 'search_fields'],
  first: { records: 15 * 30 + 2 * 30, database_info: 1, search_fields: 3 }, // weekly windows share their edge days
  second: { records: 4 * 30, database_info: 1, search_fields: 3 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path.endsWith('/esearch.fcgi') && r.query.get('retstart') === '200'), 'pages through the IDs');
    assert.ok(requests.filter((r) => r.path.endsWith('.fcgi') && r.query.get('db') === 'pubmed').every((r) => r.query.get('api_key') === 'good' && r.query.get('email') === 'me@example.com'), 'sends the key and the email');
    const [r] = await warehouse("SELECT count(*)::INT AS n, count(pmcid)::INT AS p, count(DISTINCT entrez_date::DATE)::INT AS d FROM raw.records");
    assert.deepEqual({ ...r }, { n: 16 * 30, p: 16 * 15, d: 16 });
    const [one] = await warehouse("SELECT last_author, authors->0->>'name' AS first, doi IS NOT NULL AS has_doi, document->>'source' AS src FROM raw.records LIMIT 1");
    assert.deepEqual({ ...one }, { last_author: 'Lee K', first: 'Smith J', has_doi: true, src: 'Nat Commun' });
    const [i] = await warehouse("SELECT menu_name, record_count::INT AS record_count, strftime(last_update AT TIME ZONE 'UTC', '%Y-%m-%d %H:%M') AS u FROM raw.database_info");
    assert.deepEqual({ ...i }, { menu_name: 'PubMed', record_count: 39000000, u: '2026-12-28 03:00' });
    const [f] = await warehouse("SELECT full_name, is_date FROM raw.search_fields WHERE name = 'EDAT'");
    assert.deepEqual({ ...f }, { full_name: 'Entry Date', is_date: true });
  },
});
