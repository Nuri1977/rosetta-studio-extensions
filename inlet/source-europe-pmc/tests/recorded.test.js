'use strict';
// End to end against recorded Europe PMC answers
// (tests/recorded/europe-pmcApi.js, sample data written by hand in the shape
// of the Europe PMC RESTful web service documentation, not captured from the
// real service): check, discover, a first sync of a search into a DuckDB
// warehouse (cursor paging), then newly indexed articles and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createEuropePmcApi, ORIGIN, DAY } = require('./recorded/europe-pmcApi');
const connector = require('../main');

const today = Date.parse(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`);
const api = createEuropePmcApi(today);

runRecordedApiSuite({
  name: 'Europe PMC',
  type: 'source-europe-pmc',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { query: 'malaria AND AFF:"Skopje"', start_date: new Date(today - 70 * DAY).toISOString().slice(0, 10) },
  badConfig: { query: '  ' },
  badMessage: /Fill in a search/,
  streams: ['articles', 'article_authors', 'article_grants'],
  first: { articles: 1300, article_authors: 3250, article_grants: 432 },
  second: { articles: 4, article_authors: 10, article_grants: 10 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path.endsWith('/search') && r.query.get('cursorMark') !== '*' && r.query.get('resultType') === 'core'), 'reads a second page by cursor');
    assert.equal(await n('SELECT count(*) AS n FROM raw.articles'), 1303);
    const [a] = await warehouse("SELECT source, pmcid, journal_title, pub_year, is_open_access, keywords FROM raw.articles WHERE id = 'MED:39000003'");
    assert.deepEqual({ ...a, keywords: JSON.parse(a.keywords) }, { source: 'MED', pmcid: 'PMC11000003', journal_title: 'Sample Journal of Tropical Medicine', pub_year: 2026n, is_open_access: 'Y', keywords: ['Malaria', 'Sample'] });
    const [u] = await warehouse("SELECT full_name, orcid FROM raw.article_authors WHERE article_id = 'PPR:PPR800004' AND position = 1");
    assert.deepEqual({ ...u }, { full_name: 'Petrova A', orcid: '0000-0002-1825-0097' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.article_grants WHERE grant_id = ''"), 217);
  },
});
