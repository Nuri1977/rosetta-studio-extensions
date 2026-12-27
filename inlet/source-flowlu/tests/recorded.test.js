'use strict';
// End to end against recorded Flowlu answers (tests/recorded/flowluApi.js,
// sample data written by hand in the shape of Flowlu's API documentation, not
// captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way),
// then a new account and a won opportunity and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createFlowluApi, ORIGIN } = require('./recorded/flowluApi');
const connector = require('../main');

const api = createFlowluApi();

runRecordedApiSuite({
  name: 'Flowlu',
  type: 'source-flowlu',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { company: ' https://Acme.flowlu.com ', api_key: ` ${api.key} ` },
  badConfig: { company: 'acme', api_key: 'wrong' },
  badMessage: /Flowlu refused the API key \(Invalid api key\)/,
  streams: ['accounts', 'opportunities', 'pipelines', 'pipeline_stages'],
  first: { accounts: 250, opportunities: 40, pipelines: 2, pipeline_stages: 4 },
  second: { accounts: 251, opportunities: 40, pipelines: 2, pipeline_stages: 4 },
  after: async ({ n, warehouse, requests }) => {
    const acc = requests.filter((r) => r.path === '/api/v1/module/crm/account/list');
    assert.ok(acc.some((r) => r.query.get('page') === '3'), 'pages through the accounts');
    assert.ok(acc.every((r) => r.query.get('api_key')), 'sends the key as api_key');
    const [o] = await warehouse('SELECT active::INT AS a, pipeline_stage_id::INT AS s, budget::DOUBLE AS b FROM raw.opportunities WHERE id = 503');
    assert.deepEqual({ ...o }, { a: 3, s: 13, b: 1751.5 });
    assert.equal(await n('SELECT count(*) AS n FROM raw.accounts WHERE type = 1'), 84);
  },
});
