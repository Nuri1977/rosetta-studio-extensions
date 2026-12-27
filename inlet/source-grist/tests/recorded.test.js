'use strict';
// End to end against recorded Grist answers (tests/recorded/gristApi.js,
// sample data written by hand in the shape of Grist's API reference, not
// captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way),
// then a new row and a changed cell, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createGristApi, ORIGIN } = require('./recorded/gristApi');
const connector = require('../main');

const api = createGristApi();

runRecordedApiSuite({
  name: 'Grist',
  type: 'source-grist',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/`, api_key: ` ${api.key} ` },
  badConfig: { url: ORIGIN, api_key: 'wrong' },
  badMessage: /Grist refused the API key \(invalid API key\)/,
  streams: ['orgs', 'workspaces', 'docs', 'tables', 'records'],
  first: { orgs: 1, workspaces: 2, docs: 2, tables: 3, records: 3 },
  // Every stream is read whole each time.
  second: { orgs: 1, workspaces: 2, docs: 2, tables: 3, records: 4 },
  after: async ({ warehouse }) => {
    const [r] = await warehouse("SELECT fields->>'Email' AS email FROM raw.records WHERE doc_id = 'dCrm1' AND table_id = 'Contacts' AND id = 1");
    assert.deepEqual(r, { email: 'ana@new.example.com' });
    const [d] = await warehouse("SELECT workspace_id::INTEGER AS ws, name FROM raw.docs WHERE id = 'dInv2'");
    assert.deepEqual(d, { ws: 11, name: 'Inventory' });
  },
});
