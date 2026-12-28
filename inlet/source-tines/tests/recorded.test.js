'use strict';
// End to end against recorded Tines answers (tests/recorded/tinesApi.js,
// sample data written by hand in the shape of Tines' API documentation, not
// captured from a real tenant): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// and a renamed story and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createTinesApi, ORIGIN } = require('./recorded/tinesApi');
const connector = require('../main');

const api = createTinesApi();

runRecordedApiSuite({
  name: 'Tines',
  type: 'source-tines',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { tenant: ' https://Acme.tines.com/ ', api_key: ` ${api.key} ` },
  badConfig: { tenant: 'acme.tines.com', api_key: 'wrong' },
  badMessage: /Tines \(acme\.tines\.com\) refused the API key \(Unauthorized\)/,
  streams: ['stories', 'teams', 'folders', 'audit_logs'],
  first: { stories: 612, teams: 2, folders: 3, audit_logs: 40 },
  second: { stories: 613, teams: 2, folders: 3, audit_logs: 40 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/stories' && r.query.get('page') === '2'), 'follows next_page');
    const [s] = await warehouse("SELECT team_id AS t, change_control_enabled AS c, json_extract_string(owners, '$[0]') AS o FROM raw.stories WHERE slug = 'story_1'");
    assert.deepEqual({ ...s }, { t: 2n, c: true, o: '5' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.stories WHERE name = 'Story 0, renamed'"), 1);
    assert.equal(await n("SELECT count(*) AS n FROM raw.audit_logs WHERE operation_name = 'Login'"), 20);
  },
});
