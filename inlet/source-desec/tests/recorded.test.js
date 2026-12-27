'use strict';
// End to end against recorded deSEC answers (tests/recorded/desecApi.js,
// sample data written by hand in the shape of deSEC's API documentation, not
// captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer and a record list
// long enough to need cursor paging), then a changed and a new record set,
// and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createDesecApi, ORIGIN } = require('./recorded/desecApi');
const connector = require('../main');

const api = createDesecApi();

runRecordedApiSuite({
  name: 'deSEC',
  type: 'source-desec',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { token: ` ${api.token} ` },
  badConfig: { token: 'wrong' },
  badMessage: /deSEC refused the API token \(Invalid token\.\)/,
  streams: ['domains', 'rrsets'],
  first: { domains: 2, rrsets: 523 },
  // No changed-since filter, so both streams are read whole again.
  second: { domains: 2, rrsets: 524 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/domains/example.org/rrsets/' && r.query.get('cursor') === '500'));
    const [a] = await warehouse("SELECT name, records->>'$[0]' AS ip FROM raw.rrsets WHERE domain = 'example.dedyn.io' AND subname = '' AND type = 'A'");
    assert.deepEqual(a, { name: 'example.dedyn.io.', ip: '192.0.2.2' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.rrsets WHERE domain = 'example.org'"), 521);
  },
});
