'use strict';
// End to end against recorded Little Green Light answers
// (tests/recorded/littleGreenLightApi.js, sample data written by hand in the
// shape of its API documentation, not captured from a real account): check,
// discover, a first sync of every stream into a DuckDB warehouse (with one
// rate limit answer on the way), then a new and a renamed constituent and a
// second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createLittleGreenLightApi, ORIGIN } = require('./recorded/littleGreenLightApi');
const connector = require('../main');

const api = createLittleGreenLightApi();

runRecordedApiSuite({
  name: 'Little Green Light',
  type: 'source-little-green-light',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /Little Green Light refused the API key \(Unauthorized\)/,
  streams: ['constituents', 'gifts', 'funds', 'campaigns', 'appeals', 'events'],
  first: { constituents: 60, gifts: 30, funds: 2, campaigns: 1, appeals: 2, events: 1 },
  second: { constituents: 61, gifts: 30, funds: 2, campaigns: 1, appeals: 2, events: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/constituents' && r.query.get('offset') === '50'), 'follows next_link');
    const [g] = await warehouse('SELECT fund_name AS f, appeal_id AS a, payment_type AS p, received_amount AS r FROM raw.gifts WHERE id = 901');
    assert.deepEqual({ ...g }, { f: 'Fund 2', a: 1n, p: 'Check', r: 50 });
    assert.equal(await n("SELECT count(*) AS n FROM raw.constituents WHERE last_name = 'Renamed'"), 1);
    assert.equal(await n("SELECT count(*) AS n FROM raw.constituents WHERE json_extract_string(email_addresses, '$[0].address') = 'lee3@park.example'"), 1);
  },
});
