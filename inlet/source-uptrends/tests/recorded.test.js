'use strict';
// End to end against recorded Uptrends answers (tests/recorded/uptrendsApi.js,
// sample data written by hand in the shape of the Uptrends API v4
// documentation, not captured from a real account): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on
// the way), then 20 new checks and a second sync from the saved timestamp.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createUptrendsApi, ORIGIN } = require('./recorded/uptrendsApi');
const connector = require('../main');

const api = createUptrendsApi();

runRecordedApiSuite({
  name: 'Uptrends',
  type: 'source-uptrends',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { username: ' api-user ', password: 'api-pass', start_date: '2026-07-01T00:00:00Z', lookback_minutes: 15 },
  badConfig: { username: 'api-user', password: 'wrong' },
  badMessage: /Uptrends refused the API account \(Authorization has been denied/,
  streams: ['monitors', 'monitor_groups', 'operators', 'checkpoints', 'monitor_checks'],
  first: { monitors: 2, monitor_groups: 2, operators: 1, checkpoints: 3, monitor_checks: 250 },
  second: { monitors: 2, monitor_groups: 2, operators: 1, checkpoints: 3, monitor_checks: 24 },
  after: async ({ n, warehouse }) => {
    assert.equal(await n('SELECT count(*) AS n FROM raw.monitor_checks'), 270);
    assert.equal(await n("SELECT count(*) AS n FROM raw.monitor_checks WHERE error_level = 'Confirmed'"), 6);
    const [c] = await warehouse("SELECT code AS c, is_primary_checkpoint AS p FROM raw.checkpoints WHERE id = 3");
    assert.deepEqual({ ...c }, { c: 'SYD', p: false });
  },
});
