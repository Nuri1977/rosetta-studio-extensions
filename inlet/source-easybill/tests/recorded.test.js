'use strict';
// End to end against recorded easybill answers (tests/recorded/easybillApi.js,
// sample data written by hand in the shape of easybill's API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a paid invoice and a new position, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createEasybillApi, ORIGIN } = require('./recorded/easybillApi');
const connector = require('../main');

const api = createEasybillApi();

runRecordedApiSuite({
  name: 'easybill',
  type: 'source-easybill',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /easybill refused the API key \(Unauthorized\)/,
  streams: ['customers', 'customer_groups', 'documents', 'document_payments', 'positions', 'projects', 'tasks', 'time_trackings'],
  first: { customers: 1150, customer_groups: 1, documents: 3, document_payments: 1, positions: 1, projects: 1, tasks: 1, time_trackings: 1 },
  // Every stream is read whole again.
  second: { customers: 1150, customer_groups: 1, documents: 3, document_payments: 1, positions: 2, projects: 1, tasks: 1, time_trackings: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/rest/v1/customers' && r.query.get('page') === '2' && r.query.get('limit') === '1000'));
    assert.ok(!requests.some((r) => r.path === '/rest/v1/customers' && r.query.get('page') === '3'));
    const [d] = await warehouse("SELECT status, paid_amount::INTEGER AS paid_amount, CAST(due_date AS VARCHAR) AS due_date FROM raw.documents WHERE number = 'RE-2'");
    assert.equal(d.status, 'DONE');
    assert.equal(d.paid_amount, 11900);
    assert.match(d.due_date, /^\d{4}-\d\d-\d\d$/);
    assert.equal(await n('SELECT count(*) AS n FROM raw.positions'), 2);
  },
});
