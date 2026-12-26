'use strict';
// End to end against recorded Harvest Forecast answers (tests/recorded/
// forecastApi.js, sample data written by hand in the shape of the Forecast API,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way),
// then a new assignment and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createForecastApi, ORIGIN } = require('./recorded/forecastApi');
const connector = require('../main');

const api = createForecastApi();
const DAY = 24 * 3600 * 1000;
const from = new Date(Date.now() - 200 * DAY).toISOString().slice(0, 10);

runRecordedApiSuite({
  name: 'Harvest Forecast',
  type: 'source-harvest-forecast',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { access_token: ` ${api.token} `, account_id: api.account, start_date: from, days_ahead: 200 },
  badConfig: { access_token: 'wrong', account_id: api.account },
  badMessage: /Forecast refused the token or account ID \(non-existent token or account\)/,
  streams: ['projects', 'people', 'clients', 'milestones', 'placeholders', 'assignments'],
  // Assignments start every 15 days from 300 days back; 200 days back to 200 ahead holds 27 of them (195 back to 195 ahead).
  first: { projects: 3, people: 2, clients: 2, milestones: 1, placeholders: 1, assignments: 27 },
  second: { projects: 3, people: 2, clients: 2, milestones: 1, placeholders: 1, assignments: 28 },
  after: async ({ n, requests }) => {
    const windows = requests.filter((r) => r.path === '/assignments');
    assert.ok(windows.length >= 10);
    assert.equal(windows[0].query.get('start_date'), from);
    assert.equal(await n('SELECT count(*) AS n FROM raw.assignments WHERE placeholder_id = 30 AND person_id IS NULL') > 0, true);
    assert.equal(await n('SELECT count(*) AS n FROM raw.projects WHERE archived AND end_date IS NULL'), 1);
  },
});
