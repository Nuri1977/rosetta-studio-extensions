'use strict';
// End to end against recorded NetHunt CRM answers (tests/recorded/nethuntApi.js,
// sample data written by hand in the shape of NetHunt's integration API
// documentation, not captured from a real account): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on
// the way), then a new record and an incremental sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createNetHuntApi, ORIGIN } = require('./recorded/nethuntApi');
const connector = require('../main');

const api = createNetHuntApi();

runRecordedApiSuite({
  name: 'NetHunt CRM',
  type: 'source-nethunt-crm',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { email: ` ${api.email} `, api_key: ` ${api.key} ` },
  badConfig: { email: api.email, api_key: 'wrong' },
  badMessage: /NetHunt CRM refused the email and API key \(Invalid credentials\)/,
  streams: ['folders', 'folder_fields', 'records'],
  first: { folders: 2, folder_fields: 7, records: 165 },
  second: { folders: 2, folder_fields: 7, records: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/zapier/triggers/new-record/f2' && r.query.get('since').startsWith('2026-01-01T02:19')), 'reads from the last record read, in every folder');
    const [r] = await warehouse("SELECT folder_name AS f, json_extract(fields, '$.Amount')::INT AS a, json_extract_string(fields, '$.Stage') AS s FROM raw.records WHERE id = 'f2r25'");
    assert.deepEqual({ ...r }, { f: 'Deals', a: 2500, s: 'Won' });
    assert.equal(await n('SELECT count(*) AS n FROM raw.records'), 166);
    assert.equal(await n("SELECT count(*) AS n FROM raw.folder_fields WHERE folder_id = 'f2'"), 4);
  },
});
