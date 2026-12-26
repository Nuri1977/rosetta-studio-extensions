'use strict';
// End to end against recorded Dub answers (tests/recorded/dubApi.js, sample
// data written by hand in the shape of Dub's API reference, not captured from
// a real account): check, discover, a first sync of every stream into a DuckDB
// warehouse (with one rate limit answer on the way), then a new link and a
// second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createDubApi, ORIGIN } = require('./recorded/dubApi');
const connector = require('../main');

const api = createDubApi();

runRecordedApiSuite({
  name: 'Dub',
  type: 'source-dub',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /Dub refused the API key \(Unauthorized: Invalid API key\.\)/,
  streams: ['links', 'domains', 'tags'],
  first: { links: 250, domains: 1, tags: 2 },
  // Every stream is read whole again, with the new link.
  second: { links: 251, domains: 1, tags: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/links' && r.query.get('page') === '3' && r.query.get('showArchived') === 'true'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.links WHERE archived'), 11);
    const [r] = await warehouse("SELECT short_link AS s, sale_amount AS a FROM raw.links WHERE id = 'link_0007'");
    assert.deepEqual({ ...r }, { s: 'https://go.example.com/p7', a: 1999 });
  },
});
