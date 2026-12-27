'use strict';
// End to end against recorded Nagios XI answers (tests/recorded/nagiosXiApi.js,
// sample data written by hand in the shape of Nagios XI's API documentation,
// not captured from a real server): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new state change and an incremental sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createNagiosXiApi, ORIGIN } = require('./recorded/nagiosXiApi');
const connector = require('../main');

const api = createNagiosXiApi();

runRecordedApiSuite({
  name: 'Nagios XI',
  type: 'source-nagios-xi',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: ' https://nagios.example.com/ ', api_key: ` ${api.key} ` },
  badConfig: { url: 'https://nagios.example.com/nagiosxi/api/v1', api_key: 'wrong' },
  badMessage: /Nagios XI refused the API key \(Invalid API Key\)/,
  streams: ['host_status', 'service_status', 'state_history', 'comments', 'downtimes'],
  first: { host_status: 3, service_status: 1, state_history: 40, comments: 1, downtimes: 1 },
  // State history from the saved time on (the newest entry again, inclusive),
  // with the new one; the rest are read whole.
  second: { host_status: 3, service_status: 1, state_history: 2, comments: 1, downtimes: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/nagiosxi/api/v1/objects/statehistory' && r.query.get('starttime') && r.query.get('endtime')));
    assert.equal(await n('SELECT count(*) AS n FROM raw.state_history'), 41);
    assert.equal(await n('SELECT count(*) AS n FROM raw.host_status WHERE current_state = 0'), 3);
    const [d] = await warehouse("SELECT duration::INTEGER AS d, is_fixed AS f FROM raw.downtimes WHERE host_name = 'web2'");
    assert.deepEqual({ ...d }, { d: 3600, f: true });
  },
});
