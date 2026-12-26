'use strict';
// End to end against recorded Short.io answers (tests/recorded/shortIoApi.js,
// sample data written by hand in the shape of Short.io's API reference, not
// captured from a real account): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// link and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createShortIoApi, ORIGIN } = require('./recorded/shortIoApi');
const connector = require('../main');

const api = createShortIoApi();

runRecordedApiSuite({
  name: 'Short.io',
  type: 'source-short-io',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /Short\.io refused the API key \(Invalid API key\)/,
  streams: ['domains', 'links'],
  first: { domains: 2, links: 324 },
  // Every stream is read whole again, with the new link.
  second: { domains: 2, links: 325 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/links' && r.query.get('pageToken') === '300'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.links WHERE archived'), 33);
    const [r] = await warehouse("SELECT domain_id AS d, short_url AS s FROM raw.links WHERE id_string = 'lnk_410002_1'");
    assert.deepEqual({ ...r }, { d: 410002n, s: 'https://ex.link/p1' });
  },
});
