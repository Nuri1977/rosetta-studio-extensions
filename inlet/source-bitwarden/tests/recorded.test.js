'use strict';
// End to end against recorded Bitwarden answers (tests/recorded/bitwardenApi.js,
// sample data written by hand in the shape of Bitwarden's Public API
// documentation, not captured from a real organization): check, a refused API
// key, discover, a first sync of every stream into a DuckDB warehouse (with
// one busy answer on the way), then a new event and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBitwardenApi } = require('./recorded/bitwardenApi');
const connector = require('../main');

const api = createBitwardenApi();
const config = { region: 'us', client_id: ` ${api.clientId} `, client_secret: api.clientSecret };

runRecordedApiSuite({
  name: 'Bitwarden',
  type: 'source-bitwarden',
  connector,
  api: { origins: { 'https://identity.bitwarden.com': api.identity, 'https://api.bitwarden.com': api.api }, advance: api.advance },
  config,
  badConfig: { ...config, client_secret: 'wrong' },
  badMessage: /invalid_client/,
  streams: ['members', 'groups', 'collections', 'policies', 'events'],
  first: { members: 2, groups: 1, collections: 1, policies: 1, events: 3 },
  // Events from the newest one seen (21 Dec 08:00, read again) on.
  second: { members: 2, groups: 1, collections: 1, policies: 1, events: 2 },
  after: async ({ warehouse }) => {
    const rows = await warehouse('SELECT id, type FROM raw.events ORDER BY date');
    assert.deepEqual(rows.map((r) => Number(r.type)), [1000, 1100, 1500, 1700]);
    assert.equal(rows[2].id, '2026-12-21T08:00:00.000Z|1500|u-1|m-2||||');
  },
});
