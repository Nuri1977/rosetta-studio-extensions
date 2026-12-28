'use strict';
// End to end against recorded Sinch SMS answers (tests/recorded/sinchApi.js,
// sample data written by hand in the shape of Sinch's SMS API documentation,
// not captured from a real service plan): check, discover, a first sync of
// every stream into a DuckDB warehouse (with one rate limit answer on the
// way), then a new batch, its delivery report and a new inbound message, and
// an incremental sync (which reads an hour back again).
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSinchApi, ORIGIN } = require('./recorded/sinchApi');
const connector = require('../main');

const api = createSinchApi();
const inc = { batches: 'created_at', inbounds: 'received_at', delivery_reports: 'at' };

runRecordedApiSuite({
  name: 'Sinch SMS',
  type: 'source-sinch',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { region: 'eu', service_plan_id: ` ${api.plan} `, api_token: ` ${api.key} `, start_date: '2025-12-01T00:00:00Z' },
  badConfig: { region: 'eu', service_plan_id: api.plan, api_token: 'wrong' },
  badMessage: /Sinch refused the service plan and token \(Invalid credentials\)/,
  streams: ['batches', 'inbounds', 'delivery_reports', 'groups'],
  pick: (s) => (inc[s] ? { syncMode: 'incremental', destinationSyncMode: 'append_dedup', cursorField: [inc[s]] } : undefined),
  first: { batches: 330, inbounds: 120, delivery_reports: 330, groups: 7 },
  second: { batches: 62, inbounds: 22, delivery_reports: 62, groups: 7 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path.endsWith('/batches') && r.query.get('page') === '3' && r.query.get('page_size') === '100'), 'pages with page from 0');
    assert.ok(requests.some((r) => r.path.endsWith('/batches') && r.query.get('start_date') === '2025-12-01T00:00:00Z'), 'first read starts at the start date');
    const [d] = await warehouse("SELECT status, code FROM raw.delivery_reports WHERE batch_id = '01BATCHNEW'");
    assert.deepEqual({ ...d }, { status: 'Dispatched', code: 401n });
    const [g] = await warehouse("SELECT size FROM raw.groups WHERE id = '01GRP1'");
    assert.equal(g.size, 99n);
    assert.equal(await n('SELECT count(*) AS n FROM raw.batches'), 331);
  },
});
