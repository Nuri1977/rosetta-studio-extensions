'use strict';
// End to end against recorded Umbraco Content Delivery API answers
// (tests/recorded/umbracoApi.js, sample data written by hand in the shape of
// Umbraco's documentation, not captured from a real site): check, discover, a
// first sync of both streams into a DuckDB warehouse (with one rate limit
// answer on the way), then new and changed content and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createUmbracoApi, ORIGIN } = require('./recorded/umbracoApi');
const connector = require('../main');

const api = createUmbracoApi();

runRecordedApiSuite({
  name: 'Umbraco',
  type: 'source-umbraco',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: ' https://www.example.com/umbraco ', api_key: ` ${api.key} `, media_path: '/images/' },
  badConfig: { url: ORIGIN, api_key: 'wrong' },
  badMessage: /Umbraco refused the API key \(A valid API key is required\)/,
  streams: ['content', 'media'],
  first: { content: 230, media: 1 },
  // Both are read whole again, with the new page.
  second: { content: 231, media: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/umbraco/delivery/api/v2/content' && r.query.get('skip') === '200'));
    assert.equal(await n("SELECT count(*) AS n FROM raw.content WHERE name = 'Home renamed' AND path = '/blog/page-0/'"), 1);
    const [m] = await warehouse("SELECT media_type AS t, width::INTEGER AS w, json_extract_string(properties, '$.altText') AS a FROM raw.media");
    assert.deepEqual({ ...m }, { t: 'Image', w: 400, a: 'Acme logo' });
  },
});
