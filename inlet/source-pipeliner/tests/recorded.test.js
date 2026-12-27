'use strict';
// End to end against recorded Pipeliner CRM answers
// (tests/recorded/pipelinerApi.js, sample data written by hand in the shape of
// Pipeliner's REST API documentation, not captured from a real space): check,
// discover, a first sync of every stream into a DuckDB warehouse (with one
// rate limit answer on the way), then a renamed opportunity and a new one and
// a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createPipelinerApi, ORIGIN } = require('./recorded/pipelinerApi');
const connector = require('../main');

const api = createPipelinerApi();

runRecordedApiSuite({
  name: 'Pipeliner CRM',
  type: 'source-pipeliner',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { service_url: 'https://eu-central.api.pipelinersales.com/', space_id: ' acme_space ', username: 'api_user', password: 'api_pass', start_date: '2025-01-01' },
  badConfig: { service_url: 'eu-central.api.pipelinersales.com', space_id: 'acme_space', username: 'api_user', password: 'wrong' },
  badMessage: /Pipeliner refused the API key \(Invalid credentials\)/,
  streams: ['accounts', 'contacts', 'opportunities', 'leads', 'tasks', 'pipelines', 'steps', 'users'],
  first: { accounts: 4, contacts: 5, opportunities: 230, leads: 2, tasks: 3, pipelines: 1, steps: 3, users: 2 },
  second: { accounts: 1, contacts: 1, opportunities: 3, leads: 1, tasks: 1, pipelines: 1, steps: 3, users: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path.endsWith('/entities/Opportunities') && r.query.get('after')), 'pages with after');
    const [o] = await warehouse("SELECT name, value AS v, currency_id AS c FROM raw.opportunities WHERE id = 'o0000010-0000-4000-8000-000000000000'");
    assert.deepEqual({ ...o }, { name: 'Deal 10 renamed', v: 10000, c: 'EUR' });
    assert.equal(await n('SELECT count(*) AS n FROM raw.opportunities WHERE owner_id IS NOT NULL AND step_id IS NOT NULL'), 231);
  },
});
