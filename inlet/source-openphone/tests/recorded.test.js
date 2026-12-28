'use strict';
// End to end against recorded OpenPhone answers
// (tests/recorded/openphoneApi.js, sample data written by hand in the shape of
// OpenPhone's API reference, not captured from a real workspace): check,
// discover, a first sync of every stream into a DuckDB warehouse (with one
// rate limit answer on the way), then a new and a changed conversation and an
// incremental sync. Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createOpenphoneApi, ORIGIN } = require('./recorded/openphoneApi');
const connector = require('../main');

const api = createOpenphoneApi();

runRecordedApiSuite({
  name: 'OpenPhone',
  type: 'source-openphone',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, start_date: '2025-06-01' },
  badConfig: { api_key: 'wrong' },
  badMessage: /OpenPhone refused the API key \(Unauthorized\)/,
  streams: ['phone_numbers', 'contacts', 'conversations'],
  first: { phone_numbers: 2, contacts: 120, conversations: 230 },
  // From the saved updated_at: the last one again, the new and the changed one.
  second: { phone_numbers: 2, contacts: 120, conversations: 3 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/contacts' && r.query.get('pageToken') === '100'), 'follows nextPageToken');
    const [c] = await warehouse("SELECT first_name AS f, company AS co, json_extract_string(emails, '$[0].value') AS e FROM raw.contacts WHERE id = 'C1'");
    assert.deepEqual({ ...c }, { f: 'First1', co: 'Acme', e: 'c1@example.com' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.conversations WHERE id = 'CN5' AND assigned_to = 'US2'"), 1);
    assert.equal(await n('SELECT count(DISTINCT id) AS n FROM raw.conversations'), 231);
  },
});
