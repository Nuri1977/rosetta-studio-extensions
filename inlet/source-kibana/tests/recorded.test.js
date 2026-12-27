'use strict';
// End to end against recorded Kibana answers (tests/recorded/kibanaApi.js,
// sample data written by hand in the shape of Kibana's API reference, not
// captured from a real instance): check, discover, a first sync of every
// stream of the ops space into a DuckDB warehouse (two pages of dashboards,
// with one 503 answer on the way), then a new dashboard, a rule switched off
// and a new connector, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createKibanaApi, ORIGIN } = require('./recorded/kibanaApi');
const connector = require('../main');

const api = createKibanaApi();

runRecordedApiSuite({
  name: 'Kibana',
  type: 'source-kibana',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/`, api_key: ` ${api.key} `, space: ' ops ' },
  badConfig: { url: ORIGIN, api_key: 'wrong', space: 'ops' },
  badMessage: /Kibana refused the sign-in \(\[security_exception\]/,
  streams: ['spaces', 'dashboards', 'visualizations', 'data_views', 'alerting_rules', 'connectors'],
  first: { spaces: 2, dashboards: 140, visualizations: 2, data_views: 1, alerting_rules: 3, connectors: 1 },
  second: { spaces: 2, dashboards: 141, visualizations: 2, data_views: 1, alerting_rules: 3, connectors: 2 },
  after: async ({ warehouse, n }) => {
    const [r] = await warehouse("SELECT enabled, execution_status->>'status' AS status FROM raw.alerting_rules WHERE id = 'rule-1'");
    assert.deepEqual(r, { enabled: false, status: 'error' });
    const vis = await warehouse('SELECT id, vis_type FROM raw.visualizations ORDER BY id');
    assert.deepEqual(vis, [{ id: 'visualization-1', vis_type: 'line' }, { id: 'visualization-2', vis_type: 'table' }]);
    assert.equal(await n('SELECT count(*) AS n FROM raw.dashboards WHERE time_restore'), 70);
    assert.equal(await n('SELECT count(*) AS n FROM raw.connectors WHERE is_missing_secrets'), 1);
  },
});
