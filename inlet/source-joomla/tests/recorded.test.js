'use strict';
// End to end against recorded Joomla Web Services answers (tests/recorded/joomlaApi.js,
// sample data written by hand in the shape of Joomla's API documentation, not
// captured from a real site): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one busy answer on the way), then an edited and
// a new article and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createJoomlaApi, ORIGIN } = require('./recorded/joomlaApi');
const connector = require('../main');

const api = createJoomlaApi();

runRecordedApiSuite({
  name: 'Joomla',
  type: 'source-joomla',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/api/index.php/v1/`, api_token: ` ${api.token} ` },
  badConfig: { url: ORIGIN, api_token: 'wrong' },
  badMessage: /Joomla refused the API token/,
  streams: ['articles', 'categories', 'tags', 'contacts', 'users'],
  first: { articles: 3, categories: 1, tags: 1, contacts: 1, users: 1 },
  second: { articles: 4, categories: 1, tags: 1, contacts: 1, users: 1 },
  after: async ({ warehouse }) => {
    const rows = await warehouse('SELECT id, title, category_id, created_by FROM raw.articles ORDER BY id');
    assert.deepEqual(rows.map((r) => r.title), ['Welcome', 'Opening hours (new)', 'Summer sale', 'Winter sale']);
    assert.equal(Number(rows[0].category_id), 2);
    assert.equal(Number(rows[0].created_by), 42);
  },
});
