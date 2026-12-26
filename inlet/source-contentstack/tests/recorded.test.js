'use strict';
// End to end against recorded Contentstack answers (tests/recorded/contentstackApi.js,
// sample data written by hand in the shape of Contentstack's Content Delivery
// API reference, not captured from a real stack): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on
// the way), then a new entry and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createContentstackApi, ORIGIN } = require('./recorded/contentstackApi');
const connector = require('../main');

const api = createContentstackApi();

runRecordedApiSuite({
  name: 'Contentstack',
  type: 'source-contentstack',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, delivery_token: ` ${api.token} `, host: 'https://cdn.contentstack.io/' },
  badConfig: { api_key: api.key, delivery_token: 'wrong' },
  badMessage: /Contentstack refused the API key or delivery token \(Access denied\. Invalid delivery token\.\)/,
  streams: ['content_types', 'entries', 'assets'],
  first: { content_types: 2, entries: 231, assets: 1 },
  // Every stream is read whole again, with the new entry.
  second: { content_types: 2, entries: 232, assets: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v3/content_types/blog_post/entries' && r.query.get('skip') === '200'));
    assert.equal(await n("SELECT count(*) AS n FROM raw.entries WHERE content_type_uid = 'blog_post'"), 231);
    const [r] = await warehouse("SELECT title, version, json_extract_string(data, '$.bio') AS bio FROM raw.entries WHERE uid = 'blt_a1'");
    assert.deepEqual({ ...r }, { title: 'Mira Stone', version: 2n, bio: 'Writes about tea.' });
  },
});
