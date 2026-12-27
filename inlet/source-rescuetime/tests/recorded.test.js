'use strict';
// End to end against recorded RescueTime answers (tests/recorded/rescuetimeApi.js,
// sample data written by hand in the shape of RescueTime's API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new day and a second sync that reads from two days before the last one.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createRescueTimeApi, ORIGIN } = require('./recorded/rescuetimeApi');
const connector = require('../main');

const api = createRescueTimeApi();

runRecordedApiSuite({
  name: 'RescueTime',
  type: 'source-rescuetime',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /RescueTime refused the API key \(invalid key\)/,
  streams: ['daily_summary', 'activities', 'categories'],
  first: { daily_summary: 6, activities: 30, categories: 30 },
  second: { daily_summary: 6, activities: 10, categories: 10 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/anapi/data' && r.query.get('restrict_kind') === 'activity' && r.query.get('restrict_begin') === api.day(3)), 'reads again from two days before the last day');
    const [a] = await warehouse(`SELECT seconds::INT AS s, category AS c, productivity::INT AS p FROM raw.activities WHERE name = 'vscode' AND date = DATE '${api.day(0)}'`);
    assert.deepEqual({ ...a }, { s: 600, c: 'Software Development', p: 2 });
    assert.equal(await n('SELECT count(*) AS n FROM raw.activities'), 31);
    assert.equal(await n("SELECT count(*) AS n FROM raw.categories WHERE name = 'Video'"), 10);
    assert.equal(await n('SELECT count(*) AS n FROM raw.daily_summary WHERE productivity_pulse > 60 AND total_hours = 6.25'), 6);
  },
});
