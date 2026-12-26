'use strict';
// End to end against recorded Strapi answers (tests/recorded/strapiApi.js,
// sample data written by hand in the shape of Strapi's REST API docs, not
// captured from a real server): check, discover, a first sync into a DuckDB
// warehouse (with one rate limit answer on the way), then a new article and a
// second sync. articles answers as Strapi 5, categories as Strapi 4.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createStrapiApi, ORIGIN } = require('./recorded/strapiApi');
const connector = require('../main');

const api = createStrapiApi();

runRecordedApiSuite({
  name: 'Strapi',
  type: 'source-strapi',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: ' https://cms.example.com/api/ ', token: ` ${api.key} `, collections: 'articles, categories' },
  badConfig: { url: ORIGIN, token: 'wrong', collections: 'articles' },
  badMessage: /Strapi refused the API token \(Missing or invalid credentials\)/,
  streams: ['entries'],
  first: { entries: 251 },
  // Every collection type is read whole again, with the new article.
  second: { entries: 252 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/articles' && r.query.get('pagination[page]') === '3'));
    assert.equal(await n("SELECT count(*) AS n FROM raw.entries WHERE collection = 'articles'"), 251);
    const [r] = await warehouse("SELECT document_id AS d, json_extract_string(data, '$.title') AS t FROM raw.entries WHERE collection = 'articles' AND id = 1");
    assert.deepEqual({ ...r }, { d: 'doc0', t: 'Article 0' });
    const [c] = await warehouse("SELECT json_extract_string(data, '$.name') AS name, CAST(updated_at AS VARCHAR) LIKE '2025-05-02%' AS ok FROM raw.entries WHERE collection = 'categories'");
    assert.deepEqual({ ...c }, { name: 'Tea', ok: true });
  },
});
