'use strict';
// End to end against recorded Drupal JSON:API answers (tests/recorded/drupalApi.js,
// sample data written by hand in the shape of the JSON:API module's
// documentation, not captured from a real site): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one busy answer on the
// way), then edited and new content and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createDrupalApi, ORIGIN } = require('./recorded/drupalApi');
const connector = require('../main');

const api = createDrupalApi();

runRecordedApiSuite({
  name: 'Drupal',
  type: 'source-drupal',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/jsonapi/`, username: ` ${api.user} `, password: api.pass, content_types: 'article, page' },
  badConfig: { url: ORIGIN, username: 'reader', password: 'wrong' },
  badMessage: /Drupal refused the user name or password/,
  streams: ['nodes', 'taxonomy_terms', 'users', 'files'],
  first: { nodes: 4, taxonomy_terms: 1, users: 2, files: 1 },
  // Content from the newest changed time seen (20 Dec 12:00) on: the edited post and the new one.
  second: { nodes: 2, taxonomy_terms: 1, users: 2, files: 1 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT title, content_type, json_extract_string(fields, '$.field_subtitle') AS sub FROM raw.nodes ORDER BY drupal_internal__nid");
    assert.deepEqual(rows.map((r) => r.title), ['Welcome', 'Second post', 'Third post, edited', 'About us', 'Fourth post']);
    assert.equal(rows[3].content_type, 'page');
    assert.equal(rows[0].sub, 'Welcome subtitle');
  },
});
