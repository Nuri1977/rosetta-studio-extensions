'use strict';
// End to end against recorded Dropbox Sign answers
// (tests/recorded/dropboxSignApi.js, sample data written by hand in the shape
// of the Dropbox Sign API v3, not captured from a real account): check,
// discover, a first sync of every stream into a DuckDB warehouse (three pages
// of signature requests, with one 503 answer on the way), then a declined
// request, a new one and a new bulk send job, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createDropboxSignApi, ORIGIN } = require('./recorded/dropboxSignApi');
const connector = require('../main');

const api = createDropboxSignApi();

runRecordedApiSuite({
  name: 'Dropbox Sign',
  type: 'source-dropbox-sign',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, account_id: ' all ' },
  badConfig: { api_key: 'wrong' },
  badMessage: /Dropbox Sign refused the API key \(Unauthorized api key\)/,
  streams: ['signature_requests', 'signatures', 'templates', 'bulk_send_jobs'],
  // 230 requests: one signer each, two on every third.
  first: { signature_requests: 230, signatures: 306, templates: 2, bulk_send_jobs: 1 },
  second: { signature_requests: 231, signatures: 308, templates: 2, bulk_send_jobs: 2 },
  after: async ({ warehouse, n }) => {
    const [s] = await warehouse("SELECT status_code, decline_reason, signature_request_id FROM raw.signatures WHERE signature_id = 'sig230-1'");
    assert.deepEqual(s, { status_code: 'declined', decline_reason: 'Wrong terms', signature_request_id: 'sr0230' });
    const [r] = await warehouse("SELECT is_declined, signer_count::INTEGER AS signers, strftime(created_at, '%Y-%m-%d') AS day FROM raw.signature_requests WHERE signature_request_id = 'sr0231'");
    assert.deepEqual(r, { is_declined: false, signers: 2, day: '2026-09-10' });
    assert.equal(await n('SELECT count(*) AS n FROM raw.signature_requests WHERE is_complete'), 229);
    assert.equal(api.accounts[0], 'all');
  },
});
