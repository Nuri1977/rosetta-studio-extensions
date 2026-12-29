'use strict';
// End to end against recorded Bluesky answers (tests/recorded/blueskyApi.js,
// sample data written by hand in the shape of the Bluesky API documentation,
// not captured from the real API): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer and second pages
// on the way), then two new posts and a second sync that stops paging once
// the feed is older than the saved post. Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBlueskyApi, ORIGIN } = require('./recorded/blueskyApi');
const connector = require('../main');

const api = createBlueskyApi();

runRecordedApiSuite({
  name: 'Bluesky',
  type: 'source-bluesky',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { actors: '@Alice.test, bob.test', start_date: '2026-12-01' },
  badConfig: { actors: 'nobody.test' },
  badMessage: /Profile not found/,
  streams: ['profiles', 'posts', 'followers'],
  first: { profiles: 2, posts: 6, followers: 6 },
  second: { profiles: 2, posts: 6, followers: 6 },
  after: async ({ warehouse }) => {
    const [h] = await warehouse("SELECT count(*)::INT AS n, max(feed_time)::VARCHAR AS t, count(*) FILTER (WHERE is_repost)::INT AS r FROM raw.posts WHERE actor = 'alice.test'");
    assert.deepEqual({ ...h }, { n: 5, t: '2026-12-24 12:00:00+00', r: 1 });
    const [p] = await warehouse("SELECT embed_type, langs, like_count FROM raw.posts WHERE uri LIKE '%3ka0'");
    assert.deepEqual({ ...p, langs: JSON.parse(p.langs) }, { embed_type: 'app.bsky.embed.images#view', langs: ['en'], like_count: 10n });
    const [r] = await warehouse("SELECT reply_parent FROM raw.posts WHERE uri LIKE '%3ka2'");
    assert.equal(r.reply_parent, 'at://x/p/1');
  },
});
