'use strict';
// End to end against recorded Semantic Scholar answers (tests/recorded/semanticScholarApi.js,
// sample data written by hand in the shape of the Academic Graph API
// documentation, not captured from the real API): check, discover, a first sync
// of every stream into a DuckDB warehouse (two pages of papers, with one rate
// limit answer on the way), then a new paper and a second sync that starts from
// the saved publication day.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSemanticScholarApi, ORIGIN, KEY } = require('./recorded/semanticScholarApi');
const connector = require('../main');

const api = createSemanticScholarApi();

runRecordedApiSuite({
  name: 'Semantic Scholar',
  type: 'source-semantic-scholar',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${KEY} `, query: 'data warehouse', fields_of_study: 'Computer Science', start_date: '2026-01-01', lookback_days: 0, author_ids: '1741101' },
  badConfig: { api_key: 'wrong', query: 'x' },
  badMessage: /Semantic Scholar refused the request/,
  streams: ['papers', 'authors', 'author_papers'],
  first: { papers: 3, authors: 1, author_papers: 3 },
  second: { papers: 2, authors: 1, author_papers: 4 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/graph/v1/paper/search/bulk' && r.query.get('token') === 'TOKEN2'), 'follows the next-page token');
    assert.ok(requests.some((r) => r.query.get('publicationDateOrYear') === '2026-09-21:'), 'goes on from the saved day');
    const [p] = await warehouse("SELECT count(*)::INT AS n, max(publication_date)::VARCHAR AS d FROM raw.papers");
    assert.deepEqual({ ...p }, { n: 4, d: '2026-12-01' });
    const [a] = await warehouse("SELECT doi, is_open_access, open_access_pdf_url, json_extract_string(authors, '$[0].name') AS who FROM raw.papers WHERE paper_id = 'a2'");
    assert.deepEqual({ ...a }, { doi: '10.0000/a2', is_open_access: false, open_access_pdf_url: null, who: 'Jane Doe' });
    const [u] = await warehouse("SELECT h_index, orcid FROM raw.authors");
    assert.deepEqual({ ...u }, { h_index: 3n, orcid: '0000-0000-0000-0001' });
  },
});
