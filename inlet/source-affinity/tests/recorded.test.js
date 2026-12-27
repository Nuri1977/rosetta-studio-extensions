'use strict';
// End to end against recorded Affinity answers (tests/recorded/affinityApi.js,
// sample data written by hand in the shape of Affinity's API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new and an edited person and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createAffinityApi, ORIGIN } = require('./recorded/affinityApi');
const connector = require('../main');

const api = createAffinityApi();

runRecordedApiSuite({
  name: 'Affinity',
  type: 'source-affinity',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /Affinity refused the API key \(Unauthorized\)/,
  streams: ['lists', 'list_entries', 'persons', 'organizations', 'opportunities', 'notes'],
  first: { lists: 2, list_entries: 45, persons: 1210, organizations: 30, opportunities: 5, notes: 7 },
  second: { lists: 2, list_entries: 45, persons: 1211, organizations: 30, opportunities: 5, notes: 7 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/persons' && r.query.get('page_size') === '500' && r.query.get('page_token')), 'pages with page tokens');
    assert.ok(requests.some((r) => r.path === '/lists/12/list-entries'), 'reads the entries of each list');
    const [p] = await warehouse("SELECT last_name AS l, json_extract(organization_ids, '$[0]')::INT AS o FROM raw.persons WHERE id = 1004");
    assert.deepEqual({ ...p }, { l: '4, renamed', o: 504 });
    assert.equal(await n("SELECT count(*) AS n FROM raw.list_entries WHERE list_id = 12 AND json_extract_string(entity, '$.name') = 'Round 2'"), 1);
    assert.equal(await n('SELECT count(*) AS n FROM raw.notes WHERE updated_at IS NOT NULL'), 1);
    assert.equal(await n('SELECT count(*) AS n FROM raw.organizations WHERE "global"'), 3);
  },
});
