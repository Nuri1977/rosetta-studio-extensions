'use strict';
// End to end against recorded api.video answers (tests/recorded/apiVideoApi.js,
// sample data written by hand in the shape of api.video's API reference, not
// captured from a real account): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// video and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createApiVideoApi, ORIGIN } = require('./recorded/apiVideoApi');
const connector = require('../main');

const api = createApiVideoApi();

runRecordedApiSuite({
  name: 'api.video',
  type: 'source-api-video',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /api\.video refused the API key \(The API key is invalid\.\)/,
  streams: ['videos', 'live_streams', 'players', 'webhooks'],
  first: { videos: 230, live_streams: 1, players: 1, webhooks: 1 },
  // Every stream is read whole again, with the new video.
  second: { videos: 231, live_streams: 1, players: 1, webhooks: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/videos' && r.query.get('currentPage') === '3'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.videos WHERE NOT public'), 58);
    const cols = await warehouse("SELECT column_name AS c FROM information_schema.columns WHERE table_name = 'live_streams'");
    assert.ok(!cols.some((r) => r.c === 'stream_key'));
    const [r] = await warehouse('SELECT name AS n, broadcasting AS b FROM raw.live_streams');
    assert.deepEqual({ ...r }, { n: 'Weekly town hall', b: false });
  },
});
