'use strict';
// End to end against recorded Zotero answers (tests/recorded/zoteroApi.js,
// sample data written by hand in the shape of the Zotero Web API v3
// documentation, not captured from the real service): check, discover, a
// first sync of a user library into a DuckDB warehouse (paging by the Link
// header), then a new, a changed and a trashed item and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createZoteroApi, ORIGIN, USER, KEY } = require('./recorded/zoteroApi');
const connector = require('../main');

const api = createZoteroApi();

runRecordedApiSuite({
  name: 'Zotero',
  type: 'source-zotero',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { library_type: 'user', library_id: USER, api_key: KEY },
  badConfig: { library_type: 'user', library_id: USER, api_key: 'wrong' },
  badMessage: /refused the API key/,
  streams: ['items', 'collections', 'searches', 'tags'],
  first: { items: 230, collections: 2, searches: 1, tags: 2 },
  second: { items: 2, collections: 0, searches: 0, tags: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === `/users/${USER}/items` && r.query.get('start') === '200' && r.query.get('since') === '0'), 'reads the third page by the Link header');
    assert.ok(requests.some((r) => r.path === `/users/${USER}/items` && r.query.get('since') === '232'), 'asks for items changed after the last item version');
    assert.equal(await n('SELECT count(*) AS n FROM raw.items'), 231);
    const [a] = await warehouse("SELECT title, item_type, doi, creator_summary FROM raw.items WHERE key = 'IT000003'");
    assert.deepEqual({ ...a }, { title: 'Sample item 3, revised', item_type: 'journalArticle', doi: '10.5555/z.3', creator_summary: 'Petrova et al.' });
    const [p] = await warehouse("SELECT parent_item, content_type FROM raw.items WHERE key = 'IT000010'");
    assert.deepEqual({ ...p }, { parent_item: 'IT000009', content_type: 'application/pdf' });
    const [c] = await warehouse("SELECT parent_collection FROM raw.collections WHERE key = 'COL00002'");
    assert.equal(c.parent_collection, 'COL00001');
  },
});
