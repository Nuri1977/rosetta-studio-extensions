'use strict';
// End to end against recorded SupportBee answers (tests/recorded/supportbeeApi.js,
// sample data written by hand in the shape of SupportBee's API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new and an edited ticket and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSupportBeeApi, ORIGIN } = require('./recorded/supportbeeApi');
const connector = require('../main');

const api = createSupportBeeApi();

runRecordedApiSuite({
  name: 'SupportBee',
  type: 'source-supportbee',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { company: ' https://ACME.supportbee.com/ ', auth_token: ` ${api.token} ` },
  badConfig: { company: 'acme', auth_token: 'wrong' },
  badMessage: /SupportBee refused the API token for acme \(Invalid auth token\)/,
  streams: ['tickets', 'users', 'teams', 'labels'],
  first: { tickets: 245, users: 2, teams: 1, labels: 2 },
  second: { tickets: 246, users: 2, teams: 1, labels: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/tickets' && r.query.get('page') === '3' && r.query.get('archived') === 'any'), 'pages through archived tickets too');
    const [t] = await warehouse('SELECT subject AS s, requester_email AS e, assignee_user_id::INT AS u, assignee_team_id::INT AS g FROM raw.tickets WHERE id = 5003');
    assert.deepEqual({ ...t }, { s: 'Question 3, renamed', e: 'customer3@example.com', u: 11, g: 21 });
    assert.equal(await n('SELECT count(*) AS n FROM raw.tickets WHERE archived'), 62);
    assert.equal(await n('SELECT count(*) AS n FROM raw.tickets WHERE assignee_user_id IS NULL'), 123);
    assert.equal(await n("SELECT count(*) AS n FROM raw.users WHERE role = 'admin'"), 1);
  },
});
