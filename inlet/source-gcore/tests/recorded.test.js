'use strict';
// End to end against recorded Gcore CDN answers (tests/recorded/gcoreApi.js,
// sample data written by hand in the shape of Gcore's API reference, not
// captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way),
// then a new and a suspended resource and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createGcoreApi, ORIGIN } = require('./recorded/gcoreApi');
const connector = require('../main');

const api = createGcoreApi();

runRecordedApiSuite({
  name: 'Gcore CDN',
  type: 'source-gcore',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.token} ` },
  badConfig: { api_token: 'wrong' },
  badMessage: /Gcore refused the API token \(Invalid API key\)/,
  streams: ['cdn_resources', 'origin_groups', 'resource_rules'],
  first: { cdn_resources: 120, origin_groups: 3, resource_rules: 6 },
  second: { cdn_resources: 121, origin_groups: 3, resource_rules: 8 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/cdn/resources' && r.query.get('offset') === '100'), 'follows next through the resources');
    const [r] = await warehouse('SELECT status AS s, active AS a, origin_group_name AS g, shield_dc AS d FROM raw.cdn_resources WHERE id = 200001');
    assert.deepEqual({ ...r }, { s: 'suspended', a: false, g: 'origins-1', d: null });
    assert.equal(await n('SELECT count(*) AS n FROM raw.resource_rules WHERE resource_id = 200040'), 2);
    assert.equal(await n('SELECT count(*) AS n FROM raw.origin_groups WHERE has_related_resources'), 3);
  },
});
