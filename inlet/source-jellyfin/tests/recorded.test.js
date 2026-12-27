'use strict';
// End to end against recorded Jellyfin answers (tests/recorded/jellyfinApi.js,
// sample data written by hand in the shape of the Jellyfin API reference, not
// captured from a real server): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then two
// new activity log entries and no session, and an incremental sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createJellyfinApi, ORIGIN } = require('./recorded/jellyfinApi');
const connector = require('../main');

const api = createJellyfinApi();

runRecordedApiSuite({
  name: 'Jellyfin',
  type: 'source-jellyfin',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { base_url: ` ${ORIGIN}/ `, api_key: ` ${api.key} ` },
  badConfig: { base_url: ORIGIN, api_key: 'wrong' },
  badMessage: /Jellyfin refused the API key \(Unauthorized\)/,
  streams: ['items', 'libraries', 'users', 'devices', 'sessions', 'activity_log'],
  first: { items: 212, libraries: 2, users: 2, devices: 1, sessions: 1, activity_log: 205 },
  // The activity log from its cursor (the newest entry already read, and the
  // two new ones); the rest is read whole again.
  second: { items: 212, libraries: 2, users: 2, devices: 1, sessions: 0, activity_log: 3 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/Items' && r.query.get('StartIndex') === '200' && r.query.get('Limit') === '200'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.activity_log'), 207);
    const [e] = await warehouse("SELECT series_name AS s, index_number::INTEGER AS i, parent_index_number::INTEGER AS p FROM raw.items WHERE id = 'e1'");
    assert.deepEqual({ ...e }, { s: 'Show', i: 1, p: 1 });
    assert.equal(await n("SELECT count(*) AS n FROM raw.items WHERE type = 'Movie' AND (provider_ids->>'$.Imdb') IS NOT NULL"), 210);
    assert.equal(await n('SELECT count(*) AS n FROM raw.users WHERE is_administrator'), 1);
    const cols = (await warehouse("SELECT column_name AS c FROM information_schema.columns WHERE table_name = 'items'")).map((x) => x.c);
    assert.ok(!cols.includes('path'));
  },
});
