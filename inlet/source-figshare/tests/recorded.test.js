'use strict';
// End to end against recorded Figshare answers
// (tests/recorded/figshareApi.js, sample data written by hand in the shape of
// the Figshare API documentation, not captured from the real service): check
// (and a refused token), discover, a first sync into a DuckDB warehouse
// (paging, and one rate limit answer on the way), then a new article and a
// second, incremental sync from the last publication day.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createFigshareApi, ORIGIN } = require('./recorded/figshareApi');
const connector = require('../main');

const DAY = 86400000;
const now = Date.now();
const api = createFigshareApi(now);

runRecordedApiSuite({
  name: 'Figshare',
  type: 'source-figshare',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { institution_id: 77, start_date: new Date(now - 40 * DAY).toISOString().slice(0, 10) },
  badConfig: { institution_id: 77, token: 'wrong' },
  badMessage: /refused the personal token/,
  streams: ['articles', 'collections', 'projects', 'categories', 'licenses'],
  first: { articles: 250, collections: 12, projects: 5, categories: 4, licenses: 3 },
  second: { articles: 2, collections: 1, projects: 1, categories: 4, licenses: 3 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v2/articles' && r.query.get('page') === '2' && r.query.get('order') === 'published_date'), 'reads a second page');
    assert.equal(await n('SELECT count(*) AS n FROM raw.articles'), 251);
    const [a] = await warehouse('SELECT title, defined_type_name, group_id, doi FROM raw.articles WHERE id = 20000003');
    assert.deepEqual({ ...a }, { title: 'Sample dataset 3', defined_type_name: 'figure', group_id: 30001n, doi: '10.6084/m9.figshare.20000003.v1' });
  },
});
