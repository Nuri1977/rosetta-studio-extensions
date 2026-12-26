'use strict';
// End to end against recorded FireHydrant answers (tests/recorded/firehydrantApi.js,
// sample data written by hand in the shape of FireHydrant's API reference, not
// captured from a real account): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// incident and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createFireHydrantApi, ORIGIN } = require('./recorded/firehydrantApi');
const connector = require('../main');

const api = createFireHydrantApi();

runRecordedApiSuite({
  name: 'FireHydrant',
  type: 'source-firehydrant',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /FireHydrant refused the API key \(Invalid API key\)/,
  streams: ['incidents', 'services', 'environments', 'teams', 'severities'],
  first: { incidents: 205, services: 1, environments: 1, teams: 1, severities: 3 },
  // Every stream is read whole again, with the new incident.
  second: { incidents: 206, services: 1, environments: 1, teams: 1, severities: 3 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/incidents' && r.query.get('page') === '3'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.incidents'), 206);
    const [i] = await warehouse("SELECT current_milestone AS m, severity AS s, created_by_email AS c, json_extract_string(tag_list, '$[0]') AS t FROM raw.incidents WHERE number = 1");
    assert.deepEqual({ ...i }, { m: 'started', s: 'SEV1', c: 'oncall@acme.example', t: 'auth' });
  },
});
