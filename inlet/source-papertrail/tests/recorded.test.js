'use strict';
// End to end against recorded Papertrail answers
// (tests/recorded/papertrailApi.js, sample data written by hand in the shape of
// Papertrail's API documentation, not captured from a real account): check,
// discover, a first sync of every stream into a DuckDB warehouse (with one rate
// limit answer on the way), then a new system and archive, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createPapertrailApi, ORIGIN } = require('./recorded/papertrailApi');
const connector = require('../main');

const api = createPapertrailApi();

runRecordedApiSuite({
  name: 'Papertrail',
  type: 'source-papertrail',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.token} ` },
  badConfig: { api_token: 'wrong' },
  badMessage: /Papertrail refused the API token \(Authentication failed\)/,
  streams: ['systems', 'groups', 'saved_searches', 'log_destinations', 'archives'],
  first: { systems: 4, groups: 2, saved_searches: 3, log_destinations: 1, archives: 3 },
  // Lists are not paged and have no changed-since filter, so every stream is read whole again.
  second: { systems: 5, groups: 2, saved_searches: 3, log_destinations: 1, archives: 4 },
  after: async ({ n, warehouse }) => {
    const [s] = await warehouse('SELECT group_name, query FROM raw.saved_searches WHERE id = 21');
    assert.deepEqual(s, { group_name: 'Web', query: 'status=5' });
    const [sy] = await warehouse("SELECT CAST(syslog_port AS INTEGER) AS p, strftime(last_event_at AT TIME ZONE 'UTC', '%H') AS h FROM raw.systems WHERE id = 3002");
    assert.deepEqual(sy, { p: 12345, h: '15' });
    assert.equal(await n('SELECT count(*) AS n FROM raw.archives WHERE filesize > 21000000'), 3);
  },
});
