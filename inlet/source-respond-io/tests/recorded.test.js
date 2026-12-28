'use strict';
// End to end against recorded respond.io answers
// (tests/recorded/respondIoApi.js, sample data written by hand in the shape of
// respond.io's Developer API v2 documentation, not captured from a real
// workspace): check, discover, a first sync of every stream into a DuckDB
// warehouse (with one rate limit answer on the way), then a new contact and a
// changed lifecycle, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createRespondIoApi, ORIGIN } = require('./recorded/respondIoApi');
const connector = require('../main');

const api = createRespondIoApi();

runRecordedApiSuite({
  name: 'Respond.io',
  type: 'source-respond-io',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { access_token: ` ${api.token} ` },
  badConfig: { access_token: 'wrong' },
  badMessage: /Respond\.io refused the access token \(Invalid access token\)/,
  streams: ['contacts', 'users', 'channels', 'custom_fields'],
  first: { contacts: 410, users: 3, channels: 2, custom_fields: 2 },
  second: { contacts: 411, users: 3, channels: 2, custom_fields: 2 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v2/contact/list' && r.query.get('cursorId') === '5396'), 'follows cursorId');
    const [c] = await warehouse('SELECT lifecycle, assignee_email, created_at IS NOT NULL AS t FROM raw.contacts WHERE id = 5002');
    assert.deepEqual({ ...c }, { lifecycle: 'Customer', assignee_email: null, t: true });
  },
});
