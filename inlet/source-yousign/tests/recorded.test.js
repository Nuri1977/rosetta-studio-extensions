'use strict';
// End to end against recorded Yousign answers (tests/recorded/yousignApi.js,
// sample data written by hand in the shape of Yousign's API v3 reference, not
// captured from a real organization): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one busy answer on the way), then a
// signed and a new request and a second sync. The sandbox switch sends every
// call to the sandbox address.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createYousignApi, SANDBOX } = require('./recorded/yousignApi');
const connector = require('../main');

const api = createYousignApi();

runRecordedApiSuite({
  name: 'Yousign',
  type: 'source-yousign',
  connector,
  api: { origins: { [SANDBOX]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, sandbox: true },
  badConfig: { api_key: 'wrong', sandbox: true },
  badMessage: /Yousign refused the API key/,
  streams: ['signature_requests', 'signature_request_signers', 'contacts', 'users', 'workspaces', 'templates'],
  first: { signature_requests: 3, signature_request_signers: 5, contacts: 1, users: 1, workspaces: 1, templates: 1 },
  second: { signature_requests: 4, signature_request_signers: 6, contacts: 1, users: 1, workspaces: 1, templates: 1 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT id, status FROM raw.signature_request_signers WHERE signature_request_id = 'sr-2' ORDER BY id");
    assert.deepEqual(rows.map((r) => r.status), ['signed', 'signed']);
    const [d] = await warehouse("SELECT decline_information->>'reason' AS reason, sender_email FROM raw.signature_requests WHERE id = 'sr-3'");
    assert.deepEqual(d, { reason: 'Wrong amount', sender_email: 'ana@example.com' });
  },
});
