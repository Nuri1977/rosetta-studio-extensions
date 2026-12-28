'use strict';
// End to end against recorded ServiceM8 answers (tests/recorded/servicem8Api.js,
// sample data written by hand in the shape of ServiceM8's developer
// documentation, not captured from a real account): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on
// the way), then a new and an edited job and a second sync that asks only for
// records changed since the saved edit_date (less a day).
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createServicem8Api, ORIGIN } = require('./recorded/servicem8Api');
const connector = require('../main');

const api = createServicem8Api();

runRecordedApiSuite({
  name: 'ServiceM8',
  type: 'source-servicem8',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, start_date: '2025-12-01' },
  badConfig: { api_key: 'wrong' },
  badMessage: /ServiceM8 refused the API key \(Invalid API key\)/,
  streams: ['jobs', 'clients', 'job_activities'],
  first: { jobs: 1300, clients: 4, job_activities: 6 },
  second: { jobs: 5, clients: 1, job_activities: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api_1.0/job.json' && r.query.get('cursor') !== '-1' && r.query.get('cursor')), 'follows x-next-cursor');
    assert.ok(requests.some((r) => r.query.get('$filter') === "edit_date gt '2025-12-01 00:00:00'"), 'filters on edit_date');
    const [j] = await warehouse("SELECT status AS s, total_invoice_amount AS t, invoice_sent AS i, active AS a FROM raw.jobs WHERE generated_job_id = '1026'");
    assert.deepEqual({ ...j }, { s: 'Invoice', t: 325, i: true, a: true });
    assert.equal(await n('SELECT count(*) AS n FROM raw.jobs WHERE NOT active'), 52);
    assert.equal(await n("SELECT count(*) AS n FROM raw.clients WHERE is_individual"), 1);
    assert.equal(await n('SELECT count(*) AS n FROM raw.job_activities WHERE activity_was_scheduled'), 3);
  },
});
