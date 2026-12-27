'use strict';
// End to end against recorded Typebot answers (tests/recorded/typebotApi.js,
// sample data written by hand in the shape of Typebot's API reference, not
// captured from a real account): check, discover, a first sync of every stream
// into a DuckDB warehouse (two pages of results, with one rate limit answer on
// the way), then two new results, and a second sync that reads back only to
// the day before the newest saved result.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createTypebotApi, ORIGIN } = require('./recorded/typebotApi');
const connector = require('../main');

const api = createTypebotApi();

runRecordedApiSuite({
  name: 'Typebot',
  type: 'source-typebot',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/api/v1/`, token: ` ${api.key} ` },
  badConfig: { url: ORIGIN, token: 'wrong' },
  badMessage: /Typebot refused the API token \(You are not authorized/,
  streams: ['workspaces', 'typebots', 'results'],
  first: { workspaces: 1, typebots: 2, results: 151 },
  // The two new results plus the day back from the newest saved one (r126 to r150); tb2's old result is not read again.
  second: { workspaces: 1, typebots: 2, results: 27 },
  after: async ({ warehouse, n }) => {
    assert.equal(await n('SELECT count(*) AS n FROM raw.results'), 153);
    const [r] = await warehouse("SELECT typebot_id, is_completed, variables->0->>'value' AS email FROM raw.results WHERE id = 'tb1-r152'");
    assert.deepEqual(r, { typebot_id: 'tb1', is_completed: true, email: 'user152@example.com' });
  },
});
