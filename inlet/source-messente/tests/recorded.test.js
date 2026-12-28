'use strict';
// End to end against recorded Messente answers (tests/recorded/messenteApi.js,
// sample data written by hand in the shape of the Messente API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// two new contacts and a second sync that asks for statistics from the saved
// day only.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createMessenteApi, ORIGIN } = require('./recorded/messenteApi');
const connector = require('../main');

const api = createMessenteApi();
const start = new Date(Date.now() - 5 * 86400000).toISOString().slice(0, 10);

runRecordedApiSuite({
  name: 'Messente',
  type: 'source-messente',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { username: ' msnt-user ', password: 'msnt-pass', start_date: start },
  badConfig: { username: 'msnt-user', password: 'wrong' },
  badMessage: /Messente refused the API username and password/,
  streams: ['groups', 'contacts', 'group_members', 'daily_statistics'],
  first: { groups: 1, contacts: 3, group_members: 2, daily_statistics: 12 },
  second: { groups: 1, contacts: 5, group_members: 2, daily_statistics: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/statistics/reports' && r.body.start_date === start), 'asks for the first day');
    assert.equal(await n('SELECT count(*) AS n FROM raw.daily_statistics'), 12);
    const [s] = await warehouse(`SELECT sum_of_messages::INT AS m FROM raw.daily_statistics WHERE day = DATE '${start}' AND country = 'FI'`);
    assert.deepEqual({ ...s }, { m: Number(start.slice(8, 10)) });
    const [g] = await warehouse('SELECT count(*)::INT AS c FROM raw.group_members WHERE group_id = \'5792a02a-e5c2-422b-a0a0-0ae65d814663\'');
    assert.deepEqual({ ...g }, { c: 2 });
  },
});
