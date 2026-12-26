'use strict';
// End to end against recorded Flipt answers (tests/recorded/fliptApi.js,
// sample data written by hand in the shape of Flipt's REST API v1 reference,
// not captured from a real server): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new flag and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createFliptApi, ORIGIN } = require('./recorded/fliptApi');
const connector = require('../main');

const api = createFliptApi();

runRecordedApiSuite({
  name: 'Flipt',
  type: 'source-flipt',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/`, token: ` ${api.token} ` },
  badConfig: { url: ORIGIN, token: 'wrong' },
  badMessage: /Flipt refused the client token \(request was not authenticated\)/,
  streams: ['namespaces', 'flags', 'segments'],
  first: { namespaces: 2, flags: 206, segments: 1 },
  // Every stream is read whole again, with the new flag.
  second: { namespaces: 2, flags: 207, segments: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/namespaces/default/flags' && r.query.get('pageToken') === '200'));
    assert.equal(await n("SELECT count(*) AS n FROM raw.flags WHERE type = 'VARIANT_FLAG_TYPE'"), 69);
    const [r] = await warehouse("SELECT namespace_key AS ns, enabled AS e FROM raw.flags WHERE key = 'dark-mode'");
    assert.deepEqual({ ...r }, { ns: 'mobile', e: true });
  },
});
