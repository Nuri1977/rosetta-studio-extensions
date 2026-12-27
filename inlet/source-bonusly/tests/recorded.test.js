'use strict';
// End to end against recorded Bonusly answers (tests/recorded/bonuslyApi.js,
// sample data written by hand in the shape of Bonusly's API documentation,
// not captured from a real company): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way),
// then a new bonus and a renamed user and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBonuslyApi, ORIGIN } = require('./recorded/bonuslyApi');
const connector = require('../main');

const api = createBonuslyApi();

runRecordedApiSuite({
  name: 'Bonusly',
  type: 'source-bonusly',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { token: ` ${api.token} `, start_date: '2026-01-01' },
  badConfig: { token: 'wrong' },
  badMessage: /Bonusly refused the access token \(Invalid access token\)/,
  streams: ['bonuses', 'users', 'redemptions'],
  first: { bonuses: 210, users: 9, redemptions: 2 },
  second: { bonuses: 2, users: 9, redemptions: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/bonuses' && r.query.get('skip') === '200'), 'follows skip');
    const [b] = await warehouse("SELECT giver_email AS g, json_array_length(receiver_ids) AS r, hashtag AS h FROM raw.bonuses WHERE id = 'b4'");
    assert.deepEqual({ ...b }, { g: 'kim1@co.example', r: 2n, h: '#teamwork' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.users WHERE display_name = 'Kim Renamed'"), 1);
    assert.equal(await n("SELECT count(*) AS n FROM raw.redemptions WHERE reward_name = 'Coffee card'"), 2);
  },
});
