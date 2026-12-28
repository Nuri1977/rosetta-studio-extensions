'use strict';
// End to end against recorded Housecall Pro answers
// (tests/recorded/housecallProApi.js, sample data written by hand in the shape
// of Housecall Pro's API documentation, not captured from a real account):
// check, discover, a first sync of every stream into a DuckDB warehouse (with
// one rate limit answer on the way), then a new customer and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createHousecallProApi, ORIGIN } = require('./recorded/housecallProApi');
const connector = require('../main');

const api = createHousecallProApi();

runRecordedApiSuite({
  name: 'Housecall Pro',
  type: 'source-housecall-pro',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /Housecall Pro refused the API key \(Unauthorized\)/,
  streams: ['customers', 'jobs', 'estimates', 'employees'],
  first: { customers: 150, jobs: 1, estimates: 1, employees: 1 },
  // No incremental reads: every stream is read whole again, with the new customer.
  second: { customers: 151, jobs: 1, estimates: 1, employees: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/customers' && r.query.get('page') === '2'));
    assert.equal(await n("SELECT count(*) AS n FROM raw.customers WHERE company = 'Acme Rentals' AND json_extract_string(addresses, '$[0].city') = 'Austin'"), 1);
    const [j] = await warehouse("SELECT customer_id AS c, work_status AS s, total_amount::INT AS t, completed_at IS NOT NULL AS done FROM raw.jobs WHERE id = 'job_1'");
    assert.deepEqual({ ...j }, { c: 'cus_000001', s: 'complete unrated', t: 18900, done: true });
    const [e] = await warehouse("SELECT json_extract(options, '$[0].total_amount')::INT AS t FROM raw.estimates WHERE id = 'est_1'");
    assert.deepEqual({ ...e }, { t: 650000 });
  },
});
