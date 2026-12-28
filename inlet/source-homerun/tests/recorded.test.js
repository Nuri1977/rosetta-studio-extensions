'use strict';
// End to end against recorded Homerun answers (tests/recorded/homerunApi.js,
// sample data written by hand in the shape of Homerun's API documentation, not
// captured from a real account): check, discover, a first sync of both streams
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// and a moved application and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createHomerunApi, ORIGIN } = require('./recorded/homerunApi');
const connector = require('../main');

const api = createHomerunApi();

runRecordedApiSuite({
  name: 'Homerun',
  type: 'source-homerun',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /Homerun refused the API key \(Unauthenticated\.\)/,
  streams: ['vacancies', 'job_applications'],
  first: { vacancies: 4, job_applications: 205 },
  second: { vacancies: 4, job_applications: 206 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v2/job-applications' && r.query.get('page') === '3'), 'reads every page');
    assert.ok(requests.some((r) => r.query.getAll('include[]').includes('stage')), 'asks for the stage');
    const [a] = await warehouse("SELECT vacancy_id AS v, stage_name AS s, first_name AS f, email AS e FROM raw.job_applications WHERE id = 'a1'");
    assert.deepEqual({ ...a }, { v: 'v2', s: 'Screening', f: 'Cand1', e: 'cand1@example.com' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.job_applications WHERE id = 'a0' AND stage_name = 'Offer'"), 1);
    assert.equal(await n("SELECT count(*) AS n FROM raw.vacancies WHERE department_name = 'Engineering'"), 2);
  },
});
