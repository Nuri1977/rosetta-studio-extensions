'use strict';
// End to end against recorded npm answers (tests/recorded/npmApi.js, sample
// data written by hand in the shape of the npm registry and download counts
// documentation, not captured from the real API): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on
// the way), then a new version and new days and a second sync that starts
// three days before the saved day. Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createNpmApi, REGISTRY, DOWNLOADS } = require('./recorded/npmApi');
const connector = require('../main');

const api = createNpmApi();

runRecordedApiSuite({
  name: 'npm',
  type: 'source-npm',
  connector,
  api: { origins: { [REGISTRY]: api.registry, [DOWNLOADS]: api.downloads }, advance: api.advance },
  config: { packages: 'left-pad, @demo/util', start_date: '2026-12-01' },
  badConfig: { packages: 'no-such-package-here' },
  badMessage: /npm has no package no-such-package-here \(Not found\)/,
  streams: ['packages', 'versions', 'downloads_daily'],
  first: { packages: 2, versions: 4, downloads_daily: 12 },
  second: { packages: 2, versions: 5, downloads_daily: 14 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/%40demo%2Futil' || r.path === '/@demo%2Futil'), 'asks for a scoped package with its slash encoded');
    assert.ok(requests.some((r) => r.path.startsWith('/downloads/range/2026-12-20:')), 'goes on three days before the saved day');
    const [p] = await warehouse("SELECT latest_version, license, version_count, maintainers FROM raw.packages WHERE name = 'left-pad'");
    assert.deepEqual({ ...p, maintainers: JSON.parse(p.maintainers) }, { latest_version: '2.0.0', license: 'MIT', version_count: 3n, maintainers: ['alice'] });
    const [v] = await warehouse("SELECT deprecated, license, dependency_count FROM raw.versions WHERE package = '@demo/util' AND version = '1.0.0'");
    assert.deepEqual({ ...v }, { deprecated: 'Use 1.1.0', license: 'MIT', dependency_count: 0n });
    const [d] = await warehouse("SELECT count(*)::INT AS n, max(day)::VARCHAR AS d FROM raw.downloads_daily WHERE package = 'left-pad'");
    assert.deepEqual({ ...d }, { n: 9, d: '2026-12-26' });
  },
});
