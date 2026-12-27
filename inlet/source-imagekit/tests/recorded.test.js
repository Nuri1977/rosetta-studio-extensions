'use strict';
// End to end against recorded ImageKit answers (tests/recorded/imagekitApi.js,
// sample data written by hand in the shape of ImageKit's API documentation, not
// captured from a real account): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// file and folder, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createImagekitApi, ORIGIN } = require('./recorded/imagekitApi');
const connector = require('../main');

const api = createImagekitApi();

runRecordedApiSuite({
  name: 'ImageKit',
  type: 'source-imagekit',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { private_key: ` ${api.key} ` },
  badConfig: { private_key: 'wrong' },
  badMessage: /ImageKit refused the private key \(Your request does not contain private API key\.\)/,
  streams: ['files', 'folders', 'custom_metadata_fields', 'origins', 'url_endpoints'],
  first: { files: 101, folders: 1, custom_metadata_fields: 1, origins: 1, url_endpoints: 1 },
  // No changed-since filter, so every stream is read whole again.
  second: { files: 102, folders: 2, custom_metadata_fields: 1, origins: 1, url_endpoints: 1 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/files' && r.query.get('skip') === '100' && r.query.get('type') === 'file'));
    const [f] = await warehouse("SELECT name, file_path, has_alpha, CAST(size AS BIGINT) AS size FROM raw.files WHERE file_id = 'f00000000000000000000004'");
    assert.deepEqual(f, { name: 'img-4.png', file_path: '/shop/img-4.png', has_alpha: true, size: 2004n });
    const [m] = await warehouse('SELECT type, is_value_required FROM raw.custom_metadata_fields');
    assert.deepEqual(m, { type: 'Text', is_value_required: false });
  },
});
