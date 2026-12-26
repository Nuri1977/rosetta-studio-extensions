'use strict';
// End to end against recorded Forem answers (tests/recorded/foremApi.js,
// sample data written by hand in the shape of the Forem API v1 documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way),
// then a new article and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createForemApi, ORIGIN } = require('./recorded/foremApi');
const connector = require('../main');

const api = createForemApi();

runRecordedApiSuite({
  name: 'Forem',
  type: 'source-forem',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong', base_url: `${ORIGIN}/api/` },
  badMessage: /Forem refused the API key \(unauthorized\)/,
  streams: ['articles', 'comments', 'followers', 'reading_list'],
  first: { articles: 120, comments: 3, followers: 1, reading_list: 1 },
  second: { articles: 121, comments: 4, followers: 1, reading_list: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/articles/me/all' && r.query.get('page') === '2'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.articles WHERE NOT published'), 12);
    const [c] = await warehouse("SELECT article_id AS a, username AS u, reply_count AS r, json_extract_string(children, '$[0].id_code') AS k FROM raw.comments WHERE id_code = 'c1120a'");
    assert.deepEqual({ ...c }, { a: 1120n, u: 'bob', r: 1n, k: 'c1120b' });
    const [a] = await warehouse("SELECT organization AS o, json_extract_string(tag_list, '$[1]') AS t FROM raw.articles WHERE id = 1000");
    assert.deepEqual({ ...a }, { o: 'acme', t: 'webdev' });
    const [r] = await warehouse('SELECT article_id AS a, article_author AS w FROM raw.reading_list');
    assert.deepEqual({ ...r }, { a: 555n, w: 'carl' });
  },
});
