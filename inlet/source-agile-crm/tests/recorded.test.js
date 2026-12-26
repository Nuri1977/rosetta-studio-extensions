'use strict';
// End to end against recorded Agile CRM answers (tests/recorded/agileCrmApi.js,
// sample data written by hand in the shape of Agile CRM's REST API docs, not
// captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new contact and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createAgileCrmApi, ORIGIN } = require('./recorded/agileCrmApi');
const connector = require('../main');

const api = createAgileCrmApi();

runRecordedApiSuite({
  name: 'Agile CRM',
  type: 'source-agile-crm',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { domain: ' https://acme.agilecrm.com/ ', email: ` ${api.user} `, api_key: ` ${api.key} ` },
  badConfig: { domain: 'acme', email: api.user, api_key: 'wrong' },
  badMessage: /Agile CRM refused the e-mail and REST API key/,
  streams: ['contacts', 'companies', 'deals', 'users'],
  first: { contacts: 230, companies: 1, deals: 1, users: 1 },
  // Every stream is read whole again, with the new contact.
  second: { contacts: 231, companies: 1, deals: 1, users: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.equal(requests.filter((r) => r.path === '/dev/api/contacts' && r.query.get('page_size') === '100').length >= 3, true);
    assert.equal(await n('SELECT count(*) AS n FROM raw.contacts'), 231);
    const [r] = await warehouse("SELECT owner_id, json_extract_string(properties, '$[1].value') AS email, CAST(created_time AS VARCHAR) LIKE '2026-01-05%' AS ok FROM raw.contacts WHERE id = 6000");
    assert.deepEqual({ ...r }, { owner_id: 5001n, email: 'ann0@example.com', ok: true });
  },
});
