'use strict';
// End to end against recorded Discogs answers (tests/recorded/discogsApi.js,
// sample data written by hand in the shape of the Discogs API documentation,
// not captured from the real service): check, discover, a first sync of a
// user's collection, wantlist and inventory into a DuckDB warehouse (paging
// by the next link), then a new record in the collection and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createDiscogsApi, ORIGIN, USER, TOKEN } = require('./recorded/discogsApi');
const connector = require('../main');

const api = createDiscogsApi();

runRecordedApiSuite({
  name: 'Discogs',
  type: 'source-discogs',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { username: ` ${USER} `, token: TOKEN },
  badConfig: { username: USER, token: 'wrong' },
  badMessage: /refused the personal access token/,
  streams: ['collection_releases', 'collection_folders', 'wantlist', 'inventory'],
  first: { collection_releases: 240, collection_folders: 3, wantlist: 12, inventory: 130 },
  second: { collection_releases: 241, collection_folders: 3, wantlist: 12, inventory: 130 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === `/users/${USER}/collection/folders/0/releases` && r.query.get('page') === '3' && r.query.get('sort') === 'added'), 'reads the third page');
    assert.equal(await n('SELECT count(*) AS n FROM raw.collection_releases WHERE release_id = 1000005'), 2);
    const [r] = await warehouse('SELECT title, year, folder_id, rating FROM raw.collection_releases WHERE instance_id = 700000007');
    assert.deepEqual({ ...r }, { title: 'Sample Album 7', year: 1977n, folder_id: 1n, rating: 1n });
    const [l] = await warehouse('SELECT status, price, currency, release_artist FROM raw.inventory WHERE id = 3000000005');
    assert.deepEqual({ ...l }, { status: 'Draft', price: 12.5, currency: 'EUR', release_artist: 'Sample Band 5' });
    const [w] = await warehouse('SELECT notes FROM raw.wantlist WHERE release_id = 2000001');
    assert.equal(w.notes, 'first press only');
  },
});
