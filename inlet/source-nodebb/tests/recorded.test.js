'use strict';
// End to end against recorded NodeBB answers (tests/recorded/nodebbApi.js,
// sample data written by hand in the shape of NodeBB's API documentation, not
// captured from a real forum): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a
// reply, a new topic and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createNodebbApi, ORIGIN } = require('./recorded/nodebbApi');
const connector = require('../main');

const api = createNodebbApi();

runRecordedApiSuite({
  name: 'NodeBB',
  type: 'source-nodebb',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/api/`, token: ` ${api.token} ` },
  badConfig: { url: ORIGIN, token: 'wrong' },
  badMessage: /NodeBB refused the API token/,
  streams: ['categories', 'topics', 'posts', 'users', 'groups', 'tags'],
  first: { categories: 2, topics: 2, posts: 4, users: 3, groups: 1, tags: 1 },
  // Posts only for topics with a reply since the newest post seen (Dec 19).
  second: { categories: 2, topics: 3, posts: 3, users: 3, groups: 1, tags: 1 },
  after: async ({ warehouse }) => {
    const rows = await warehouse('SELECT t.title, count(p.pid)::INTEGER AS n FROM raw.topics t LEFT JOIN raw.posts p ON p.tid = t.tid GROUP BY t.title ORDER BY t.title');
    assert.deepEqual(rows.map((r) => [r.title, r.n]), [['Cannot log in', 3], ['Dark mode', 1], ['Welcome', 2]]);
    const [p] = await warehouse('SELECT username, timestamp, edited FROM raw.posts WHERE pid = 22');
    assert.equal(p.username, 'bea');
    assert.equal(p.edited, null);
  },
});
