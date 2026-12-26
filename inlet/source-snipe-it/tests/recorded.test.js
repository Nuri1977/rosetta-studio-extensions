'use strict';
// End to end against recorded Snipe-IT answers (tests/recorded/snipeItApi.js,
// sample data written by hand in the shape of Snipe-IT's API reference, not
// captured from a real server): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// asset and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSnipeItApi, ORIGIN } = require('./recorded/snipeItApi');
const connector = require('../main');

const api = createSnipeItApi();

runRecordedApiSuite({
  name: 'Snipe-IT',
  type: 'source-snipe-it',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: ' https://assets.example.com/api/v1/ ', api_key: ` ${api.key} ` },
  badConfig: { url: 'https://assets.example.com', api_key: 'wrong' },
  badMessage: /Snipe-IT refused the API key \(Unauthorized\)/,
  streams: ['hardware', 'licenses', 'users', 'locations', 'models'],
  first: { hardware: 1100, licenses: 1, users: 1, locations: 1, models: 1 },
  // Every stream is read whole again, with the new asset.
  second: { hardware: 1101, licenses: 1, users: 1, locations: 1, models: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/hardware' && r.query.get('offset') === '1000'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.hardware'), 1101);
    const [a] = await warehouse("SELECT model AS m, status AS s, created_at AS c, json_extract_string(custom_fields, '$.RAM.value') AS r FROM raw.hardware WHERE asset_tag = 'A00000'");
    assert.deepEqual({ ...a }, { m: 'MacBook Pro 14', s: 'Ready to Deploy', c: '2026-01-01 00:00:00', r: '32GB' });
  },
});
