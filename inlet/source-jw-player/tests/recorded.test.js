'use strict';
// End to end against recorded JW Player answers
// (tests/recorded/jwPlayerApi.js, sample data written by hand in the shape of
// JWP's Management API v2 reference, not captured from a real property):
// check, discover, a first sync of every stream into a DuckDB warehouse (with
// one rate limit answer on the way), then a new and a retitled media item and
// a second sync. Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createJwPlayerApi, ORIGIN } = require('./recorded/jwPlayerApi');
const connector = require('../main');

const api = createJwPlayerApi();

runRecordedApiSuite({
  name: 'JW Player',
  type: 'source-jw-player',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { site_id: ` ${api.site} `, api_secret: ` ${api.key} ` },
  badConfig: { site_id: api.site, api_secret: 'wrong' },
  badMessage: /JW Player refused the API secret \(Invalid credentials\)/,
  streams: ['media', 'playlists', 'players'],
  first: { media: 1100, playlists: 2, players: 1 },
  second: { media: 1101, playlists: 2, players: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path.endsWith('/media/') && r.query.get('page') === '3'), 'reads every page');
    const [m] = await warehouse("SELECT title AS t, category AS c, json_extract_string(tags, '$[1]') AS tag, json_extract_string(custom_params, '$.show') AS s, duration AS d FROM raw.media WHERE id = 'M0000002'");
    assert.deepEqual({ ...m }, { t: 'Clip 2', c: 'News', tag: 't2', s: 'Daily', d: 62 });
    assert.equal(await n("SELECT count(*) AS n FROM raw.media WHERE title = 'Clip 1, retitled'"), 1);
    assert.equal(await n("SELECT count(*) AS n FROM raw.media WHERE status = 'failed'"), 23);
    assert.equal(await n("SELECT count(*) AS n FROM raw.playlists WHERE playlist_type = 'dynamic'"), 1);
  },
});
