'use strict';
// End to end against recorded Immich answers (tests/recorded/immichApi.js,
// sample data written by hand in the shape of the Immich API reference, not
// captured from a real server): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then one
// asset favourited and one added, and an incremental sync of assets.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createImmichApi, ORIGIN } = require('./recorded/immichApi');
const connector = require('../main');

const api = createImmichApi();

runRecordedApiSuite({
  name: 'Immich',
  type: 'source-immich',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { base_url: ` ${ORIGIN}/api/ `, api_key: ` ${api.key} ` },
  badConfig: { base_url: ORIGIN, api_key: 'wrong' },
  badMessage: /Immich refused the API key \(Invalid API key\)/,
  streams: ['assets', 'albums', 'people', 'tags', 'users'],
  first: { assets: 260, albums: 1, people: 3, tags: 2, users: 2 },
  // Assets changed since the first sync (and the newest one already read, at
  // the cursor); the rest is read whole again.
  second: { assets: 3, albums: 1, people: 3, tags: 2, users: 2 },
  after: async ({ n, warehouse, requests }) => {
    const bodies = requests.filter((r) => r.path === '/api/search/metadata').map((r) => r.body.page);
    // The incremental sync needed only its first page.
    assert.deepEqual(bodies.slice(-2), [2, 1]);
    assert.equal(await n('SELECT count(*) AS n FROM raw.assets'), 261);
    assert.equal(await n('SELECT count(*) AS n FROM raw.assets WHERE is_favorite'), 2);
    assert.equal(await n("SELECT count(*) AS n FROM raw.assets WHERE type = 'VIDEO'"), 52);
    const [p] = await warehouse("SELECT strftime(birth_date, '%Y-%m-%d') AS b FROM raw.people WHERE id = 'p-1'");
    assert.equal(p.b, '1990-04-02');
    assert.equal(await n("SELECT count(*) AS n FROM raw.tags WHERE parent_id = 't-1'"), 1);
    const cols = (await warehouse("SELECT column_name AS c FROM information_schema.columns WHERE table_name = 'assets'")).map((x) => x.c);
    assert.ok(!cols.includes('original_path') && !cols.includes('exif_info'));
  },
});
