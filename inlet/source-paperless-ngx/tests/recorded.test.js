'use strict';
// End to end against recorded Paperless-ngx answers (tests/recorded/paperlessApi.js,
// sample data written by hand in the shape of the Paperless-ngx API
// documentation, not captured from a real server): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on
// the way), then an edited and a new document and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createPaperlessApi, ORIGIN } = require('./recorded/paperlessApi');
const connector = require('../main');

const api = createPaperlessApi();

runRecordedApiSuite({
  name: 'Paperless-ngx',
  type: 'source-paperless-ngx',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { base_url: `${ORIGIN}/api/`, api_token: ` ${api.token} ` },
  badConfig: { base_url: ORIGIN, api_token: 'wrong' },
  badMessage: /Paperless-ngx refused the API token \(Invalid token\.\)/,
  streams: ['documents', 'tags', 'correspondents', 'document_types', 'storage_paths'],
  first: { documents: 130, tags: 2, correspondents: 1, document_types: 1, storage_paths: 1 },
  // From the newest modified time: that document again, the edited one and the new one.
  second: { documents: 3, tags: 2, correspondents: 1, document_types: 1, storage_paths: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/documents/' && r.query.get('page') === '2'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.documents'), 131);
    const [d] = await warehouse("SELECT title AS t, json_array_length(tags) AS g, strftime(modified, '%Y-%m-%d') AS m FROM raw.documents WHERE id = 105");
    assert.deepEqual({ ...d }, { t: 'Invoice 5 (paid)', g: 1n, m: '2026-12-20' });
    const [t] = await warehouse('SELECT is_inbox_tag AS i, color AS c FROM raw.tags WHERE id = 2');
    assert.deepEqual({ ...t }, { i: true, c: '#ff0000' });
  },
});
