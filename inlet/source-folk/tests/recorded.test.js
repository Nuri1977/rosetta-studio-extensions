'use strict';
// End to end against recorded folk answers (tests/recorded/folkApi.js, sample
// data written by hand in the shape of folk's API v1 reference, not captured
// from a real workspace): check, discover, a first sync of every stream into a
// DuckDB warehouse (with one rate limit answer on the way), then a new person
// and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createFolkApi, ORIGIN } = require('./recorded/folkApi');
const connector = require('../main');

const api = createFolkApi();

runRecordedApiSuite({
  name: 'folk',
  type: 'source-folk',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /folk refused the API key \(Invalid API key\)/,
  streams: ['people', 'companies', 'groups'],
  first: { people: 230, companies: 1, groups: 2 },
  // Every stream is read whole again, with the new person.
  second: { people: 231, companies: 1, groups: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/people' && r.query.get('cursor') === Buffer.from('200').toString('base64')));
    assert.equal(await n("SELECT count(*) AS n FROM raw.people WHERE job_title = 'Founder'"), 58);
    const [r] = await warehouse("SELECT full_name AS f, json_extract_string(companies, '$[0].name') AS c FROM raw.people WHERE id = 'per_00007'");
    assert.deepEqual({ ...r }, { f: 'Ana7 Diaz', c: 'Acme Studio' });
  },
});
