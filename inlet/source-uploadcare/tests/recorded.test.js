'use strict';
// End to end against recorded Uploadcare answers (tests/recorded/uploadcareApi.js,
// sample data written by hand in the shape of Uploadcare's API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new file and group, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createUploadcareApi, ORIGIN } = require('./recorded/uploadcareApi');
const connector = require('../main');

const api = createUploadcareApi();

runRecordedApiSuite({
  name: 'Uploadcare',
  type: 'source-uploadcare',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { public_key: api.pub, secret_key: ` ${api.sec} ` },
  badConfig: { public_key: api.pub, secret_key: 'wrong' },
  badMessage: /Uploadcare refused the keys \(Incorrect authentication credentials\.\)/,
  streams: ['files', 'groups', 'webhooks', 'collaborators'],
  first: { files: 101, groups: 1, webhooks: 1, collaborators: 2 },
  // No changed-since filter, so every stream is read whole again.
  second: { files: 102, groups: 2, webhooks: 1, collaborators: 2 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/files/' && r.query.get('from_i') === '100'));
    const [f] = await warehouse("SELECT original_filename, CAST(size AS BIGINT) AS size, datetime_stored FROM raw.files WHERE uuid = '00000000-0000-4000-8000-000000000005'");
    assert.deepEqual({ ...f, datetime_stored: f.datetime_stored }, { original_filename: 'photo-5.jpg', size: 5000n, datetime_stored: null });
    const [c] = await warehouse("SELECT name, project_key FROM raw.collaborators WHERE email = 'dev@example.com'");
    assert.deepEqual(c, { name: 'Dev', project_key: api.pub });
  },
});
