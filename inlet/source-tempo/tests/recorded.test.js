'use strict';
// End to end against recorded Tempo answers (tests/recorded/tempoApi.js, sample
// data written by hand in the shape of the Tempo REST API 4 documentation, not
// captured from a real instance): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// worklog and a second sync from the saved cursor.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createTempoApi, ORIGIN } = require('./recorded/tempoApi');
const connector = require('../main');

const api = createTempoApi();

runRecordedApiSuite({
  name: 'Tempo',
  type: 'source-tempo',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.key} ` },
  badConfig: { api_token: 'wrong' },
  badMessage: /Tempo refused the API token \(Invalid token\)/,
  streams: ['worklogs', 'teams', 'accounts'],
  first: { worklogs: 2150, teams: 1, accounts: 1 },
  // Worklogs updated from the saved cursor's day on (that day's 50, and the new one).
  second: { worklogs: 51, teams: 1, accounts: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/4/worklogs' && r.query.get('offset') === '2000'));
    assert.ok(requests.some((r) => r.path === '/4/worklogs' && r.query.get('updatedFrom') === '2026-01-26'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.worklogs'), 2151);
    const [r] = await warehouse('SELECT issue_id::INTEGER AS i, billable_seconds::INTEGER AS b FROM raw.worklogs WHERE tempo_worklog_id = 101');
    assert.deepEqual({ ...r }, { i: 10012, b: 3600 });
  },
});
