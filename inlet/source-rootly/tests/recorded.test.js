'use strict';
// End to end against recorded Rootly answers (tests/recorded/rootlyApi.js,
// sample data written by hand in the shape of Rootly's API reference, not
// captured from a real account): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// incident and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createRootlyApi, ORIGIN } = require('./recorded/rootlyApi');
const connector = require('../main');

const api = createRootlyApi();

runRecordedApiSuite({
  name: 'Rootly',
  type: 'source-rootly',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /Rootly refused the API key \(Invalid API key\)/,
  streams: ['incidents', 'services', 'teams', 'severities', 'users'],
  first: { incidents: 215, services: 1, teams: 1, severities: 2, users: 1 },
  // Incidents changed after an hour before the last one read (the last one
  // again, and the new one); the other streams whole.
  second: { incidents: 2, services: 1, teams: 1, severities: 2, users: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/incidents' && r.query.get('page[number]') === '3'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.incidents'), 216);
    const [i] = await warehouse("SELECT status AS s, severity AS v, json_extract_string(labels, '$.area') AS a, json_extract_string(services, '$[0].name') AS n FROM raw.incidents WHERE sequential_id = 1");
    assert.deepEqual({ ...i }, { s: 'started', v: 'SEV1', a: 'api', n: 'API' });
  },
});
