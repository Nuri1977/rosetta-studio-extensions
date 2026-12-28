'use strict';
// End to end against recorded RubyGems.org answers (tests/recorded/rubygemsApi.js,
// sample data written by hand in the shape of the RubyGems.org API
// documentation, not captured from the real API): check, discover, a first
// sync of every stream into a DuckDB warehouse, then a new version and a
// second sync. Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createRubygemsApi, ORIGIN } = require('./recorded/rubygemsApi');
const connector = require('../main');

const api = createRubygemsApi();

runRecordedApiSuite({
  name: 'RubyGems',
  type: 'source-rubygems',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { gems: 'widgetry, tidy' },
  badConfig: { gems: 'no-such-gem' },
  badMessage: /RubyGems has no gem no-such-gem/,
  streams: ['gems', 'versions', 'dependencies'],
  first: { gems: 2, versions: 4, dependencies: 3 },
  second: { gems: 2, versions: 5, dependencies: 3 },
  after: async ({ warehouse }) => {
    const [g] = await warehouse("SELECT version, downloads, licenses FROM raw.gems WHERE name = 'widgetry'");
    assert.deepEqual({ ...g, licenses: JSON.parse(g.licenses) }, { version: '1.2.0', downloads: 4000n, licenses: ['MIT'] });
    const [v] = await warehouse("SELECT prerelease, created_at::VARCHAR AS c FROM raw.versions WHERE gem = 'widgetry' AND number = '1.1.0.rc1'");
    assert.deepEqual({ ...v }, { prerelease: true, c: '2025-09-01 08:00:00+00' });
    const [d] = await warehouse("SELECT requirements FROM raw.dependencies WHERE gem = 'widgetry' AND kind = 'development'");
    assert.equal(d.requirements, '~> 3.12');
  },
});
