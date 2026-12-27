'use strict';
// End to end against recorded Cosmic answers (tests/recorded/cosmicApi.js,
// sample data written by hand in the shape of Cosmic's API documentation, not
// captured from a real bucket): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a
// renamed object and a new media file, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createCosmicApi, ORIGIN } = require('./recorded/cosmicApi');
const connector = require('../main');

const api = createCosmicApi();

runRecordedApiSuite({
  name: 'Cosmic',
  type: 'source-cosmic',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { bucket_slug: ' acme ', read_key: ` ${api.key} `, drafts: true },
  badConfig: { bucket_slug: 'acme', read_key: 'wrong' },
  badMessage: /Cosmic refused the read key \(Unauthorized: read key invalid\)/,
  streams: ['object_types', 'objects', 'media'],
  first: { object_types: 2, objects: 1005, media: 2 },
  // Every stream is a full refresh, so the second sync reads all again.
  second: { object_types: 2, objects: 1005, media: 3 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v3/buckets/acme/objects' && r.query.get('skip') === '1000' && r.query.get('query') === '{"type":"posts"}'));
    const [o] = await warehouse("SELECT type, status, metadata->>'$.author' AS author FROM raw.objects WHERE slug = 'posts-0'");
    assert.deepEqual(o, { type: 'posts', status: 'draft', author: 'authors00000000000000000001' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.objects WHERE title = 'post renamed'"), 1);
  },
});
