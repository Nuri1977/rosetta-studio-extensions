'use strict';
// End to end against recorded crates.io answers (tests/recorded/cratesApi.js,
// sample data written by hand in the shape of the crates.io API, not captured
// from the real API): check, discover, a first sync of every stream into a
// DuckDB warehouse (with one rate limit answer on the way) that pages the
// versions, then new days and a second sync that keeps downloads from three
// days before the saved day. Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createCratesApi, ORIGIN } = require('./recorded/cratesApi');
const connector = require('../main');

const api = createCratesApi();

runRecordedApiSuite({
  name: 'crates.io',
  type: 'source-crates-io',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { crates: 'Serde, tokio', contact: 'data@example.com' },
  badConfig: { crates: 'no-such-crate' },
  badMessage: /crate `no-such-crate` does not exist/,
  streams: ['crates', 'versions', 'version_downloads'],
  first: { crates: 2, versions: 102, version_downloads: 24 },
  second: { crates: 2, versions: 102, version_downloads: 28 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/crates/serde/versions' && r.query.get('page') === '2'), 'pages the versions');
    assert.ok(requests.filter((r) => r.path.startsWith('/api/v1/crates/serde')).every((r) => /data@example\.com/.test(r.headers['user-agent'])), 'sends the contact in the user agent');
    const [v] = await warehouse("SELECT yanked, yank_message, published_by, features FROM raw.versions WHERE num = '1.0.1'");
    assert.deepEqual({ ...v, features: JSON.parse(v.features) }, { yanked: true, yank_message: 'broken build', published_by: 'alice', features: { default: ['std'] } });
    const [d] = await warehouse('SELECT count(*)::INT AS n, max(date)::VARCHAR AS d FROM raw.version_downloads WHERE version_id = 101');
    assert.deepEqual({ ...d }, { n: 9, d: '2026-12-26' });
  },
});
