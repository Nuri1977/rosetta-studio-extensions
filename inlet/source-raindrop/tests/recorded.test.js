'use strict';
// End to end against recorded Raindrop.io answers (tests/recorded/raindropApi.js,
// sample data written by hand in the shape of the Raindrop.io API
// documentation, not captured from a real account): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on
// the way), then a new bookmark and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createRaindropApi, ORIGIN } = require('./recorded/raindropApi');
const connector = require('../main');

const api = createRaindropApi();

runRecordedApiSuite({
  name: 'Raindrop.io',
  type: 'source-raindrop',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { access_token: ` ${api.token} `, include_trash: true },
  badConfig: { access_token: 'wrong' },
  badMessage: /Raindrop\.io refused the token \(Incorrect access_token\)/,
  streams: ['raindrops', 'collections', 'tags'],
  // 120 bookmarks and one in the trash.
  first: { raindrops: 121, collections: 2, tags: 1 },
  second: { raindrops: 122, collections: 2, tags: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/rest/v1/raindrops/0' && r.query.get('page') === '2'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.raindrops WHERE in_trash'), 1);
    const [d] = await warehouse("SELECT collection_id AS c, highlight_count AS h, json_extract_string(tags, '$[0]') AS t FROM raw.raindrops WHERE id = 4001");
    assert.deepEqual({ ...d }, { c: 11n, h: 1n, t: 'read' });
    const [c] = await warehouse('SELECT parent_id AS p, access_level AS a FROM raw.collections WHERE id = 12');
    assert.deepEqual({ ...c }, { p: 11n, a: 4n });
  },
});
