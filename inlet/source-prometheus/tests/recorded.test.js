'use strict';
// End to end against recorded Prometheus answers (tests/recorded/prometheusApi.js,
// sample data written by hand in the shape of Prometheus's API documentation,
// not captured from a real server): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new target and rule, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createPrometheusApi, ORIGIN } = require('./recorded/prometheusApi');
const connector = require('../main');

const api = createPrometheusApi();

runRecordedApiSuite({
  name: 'Prometheus',
  type: 'source-prometheus',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/`, username: ' reader ', password: 'secret pass', query: ' up ' },
  badConfig: { url: ORIGIN, username: 'reader', password: 'wrong' },
  badMessage: /Prometheus refused the sign-in/,
  streams: ['targets', 'alerts', 'rules', 'query_results'],
  first: { targets: 2, alerts: 1, rules: 2, query_results: 2 },
  // Every stream is read whole each time.
  second: { targets: 3, alerts: 1, rules: 3, query_results: 3 },
  after: async ({ warehouse }) => {
    const [t] = await warehouse("SELECT health, last_error FROM raw.targets WHERE scrape_url = 'http://10.0.2.2:9100/metrics'");
    assert.deepEqual(t, { health: 'down', last_error: 'connection refused' });
    const [r] = await warehouse("SELECT group_name, type, duration FROM raw.rules WHERE name = 'InstanceDown'");
    assert.deepEqual(r, { group_name: 'node', type: 'alerting', duration: 300 });
    const [q] = await warehouse("SELECT metric_name, value, strftime(sampled_at, '%Y-%m-%dT%H:%M:%S') AS t FROM raw.query_results WHERE metric->>'$.instance' = '10.0.2.2:9100'");
    assert.deepEqual(q, { metric_name: 'up', value: 0, t: '2026-09-21T14:13:20' });
    const [a] = await warehouse('SELECT alertname, state FROM raw.alerts');
    assert.deepEqual(a, { alertname: 'InstanceDown', state: 'firing' });
  },
});
