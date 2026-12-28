'use strict';
// End to end against recorded Congress.gov answers
// (tests/recorded/congressApi.js, sample data written by hand in the shape of
// the Congress.gov API v3 documentation, not captured from the real API):
// check, discover, a first sync of every stream into a DuckDB warehouse over
// several pages (with one rate limit answer on the way), then a changed and a
// new bill and a second sync that asks from the saved update time.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createCongressApi, ORIGIN, KEY } = require('./recorded/congressApi');
const connector = require('../main');

const api = createCongressApi();

runRecordedApiSuite({
  name: 'Congress.gov',
  type: 'source-congress-gov',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${KEY} `, start_date: '2026-12-01' },
  badConfig: { api_key: 'wrong' },
  badMessage: /Congress.gov refused the API key/,
  streams: ['bills', 'amendments', 'members', 'committees', 'congresses'],
  first: { bills: 3, amendments: 1, members: 2, committees: 2, congresses: 2 },
  second: { bills: 2, amendments: 1, members: 1, committees: 2, congresses: 2 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v3/bill' && r.query.get('fromDateTime') === '2026-12-22T10:00:00Z'), 'asks from the saved update time');
    assert.ok(requests.some((r) => r.path === '/v3/bill' && r.query.get('offset') === '2' && r.query.get('api_key') === KEY), 'follows the next page with the key');
    const [b] = await warehouse("SELECT count(*)::INT AS n, max(update_date)::VARCHAR AS t FROM raw.bills");
    assert.deepEqual({ ...b }, { n: 4, t: '2026-12-24 10:00:00+00' });
    const [t] = await warehouse("SELECT title, latest_action_date::VARCHAR AS d FROM raw.bills WHERE number = '103'");
    assert.deepEqual({ ...t }, { title: 'A bill three, renamed', d: '2026-12-23' });
  },
});
