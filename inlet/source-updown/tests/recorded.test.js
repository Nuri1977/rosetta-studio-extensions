'use strict';
// End to end against recorded Updown.io answers (tests/recorded/updownApi.js,
// sample data written by hand in the shape of Updown.io's API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way),
// then a new downtime and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createUpdownApi, ORIGIN } = require('./recorded/updownApi');
const connector = require('../main');

const api = createUpdownApi();

runRecordedApiSuite({
  name: 'Updown.io',
  type: 'source-updown',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /Updown.io refused the API key \(Invalid API key\)/,
  streams: ['checks', 'downtimes', 'recipients', 'status_pages'],
  first: { checks: 3, downtimes: 151, recipients: 1, status_pages: 1 },
  // No changed-since filter, so every stream is read whole again.
  second: { checks: 3, downtimes: 152, recipients: 1, status_pages: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/checks/chk0/downtimes' && r.query.get('page') === '2'));
    const [c] = await warehouse("SELECT down AS d, last_status AS s, ssl_valid AS v, down_since IS NULL AS u FROM raw.checks WHERE token = 'chk2'");
    assert.deepEqual({ ...c, s: Number(c.s) }, { d: true, s: 500, v: true, u: false });
    assert.equal(await n("SELECT count(*) AS n FROM raw.downtimes WHERE check_token = 'chk0' AND partial"), 75);
  },
});
