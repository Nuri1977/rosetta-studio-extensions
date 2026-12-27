'use strict';
// End to end against recorded Uptime.com answers (tests/recorded/uptimeApi.js,
// sample data written by hand in the shape of Uptime.com's API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a check back up and a new alert, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createUptimeApi, ORIGIN } = require('./recorded/uptimeApi');
const connector = require('../main');

const api = createUptimeApi();

runRecordedApiSuite({
  name: 'Uptime.com',
  type: 'source-uptime-com',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { token: ` ${api.token} ` },
  badConfig: { token: 'wrong' },
  badMessage: /Uptime\.com refused the API token \(Invalid token\.\)/,
  streams: ['checks', 'alerts', 'outages', 'check_tags', 'contacts'],
  first: { checks: 3, alerts: 260, outages: 1, check_tags: 1, contacts: 1 },
  // No changed-since filter, so every stream is read whole again.
  second: { checks: 3, alerts: 261, outages: 1, check_tags: 1, contacts: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/alerts/' && r.query.get('page') === '2' && r.query.get('page_size') === '250'));
    const [c] = await warehouse("SELECT state_is_up AS up, is_paused AS p, locations->>'$[1]' AS l FROM raw.checks WHERE pk = 1");
    assert.deepEqual(c, { up: true, p: false, l: 'Germany' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.alerts WHERE state = 'DOWN'"), 130);
    assert.equal(await n('SELECT duration_secs::INTEGER AS n FROM raw.outages WHERE pk = 1'), 3600);
  },
});
