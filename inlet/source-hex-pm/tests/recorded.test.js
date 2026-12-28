'use strict';
// End to end against recorded Hex.pm answers (tests/recorded/hexPmApi.js,
// sample data written by hand in the shape of the Hex.pm API documentation,
// not captured from the real API): check, discover, a first sync of every
// stream into a DuckDB warehouse, then a new release and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createHexPmApi, ORIGIN } = require('./recorded/hexPmApi');
const connector = require('../main');

const api = createHexPmApi();

runRecordedApiSuite({
  name: 'Hex.pm',
  type: 'source-hex-pm',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { packages: 'Plume, quill', api_key: 'demo-key' },
  badConfig: { packages: 'plume', api_key: 'bad' },
  badMessage: /Hex.pm refused the API key: invalid API key/,
  streams: ['packages', 'releases', 'owners'],
  first: { packages: 2, releases: 4, owners: 2 },
  second: { packages: 2, releases: 5, owners: 2 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.headers.authorization === 'demo-key'), 'sends the key as it is in the authorization header');
    const [p] = await warehouse("SELECT latest_version, downloads_all, release_count, licenses FROM raw.packages WHERE name = 'plume'");
    assert.deepEqual({ ...p, licenses: JSON.parse(p.licenses) }, { latest_version: '1.2.0', downloads_all: 5000n, release_count: 4n, licenses: ['Apache-2.0'] });
    const [r] = await warehouse("SELECT retired, retirement_reason, has_docs FROM raw.releases WHERE package = 'plume' AND version = '0.9.0'");
    assert.deepEqual({ ...r }, { retired: true, retirement_reason: 'security', has_docs: false });
  },
});
