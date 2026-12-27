'use strict';
// End to end against recorded imgix answers (tests/recorded/imgixApi.js,
// sample data written by hand in the shape of imgix's Management API
// documentation, not captured from a real account): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on
// the way), then a new and a recategorized asset and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createImgixApi, ORIGIN } = require('./recorded/imgixApi');
const connector = require('../main');

const api = createImgixApi();

runRecordedApiSuite({
  name: 'imgix',
  type: 'source-imgix',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /imgix refused the API key \(Invalid API key\)/,
  streams: ['sources', 'assets'],
  first: { sources: 2, assets: 1107 },
  second: { sources: 2, assets: 1108 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/sources/s-web/assets' && r.query.get('page[cursor]') === '1000'), 'follows the asset cursor');
    const [s] = await warehouse("SELECT deployment_type AS t, enabled AS e, strftime(date_deployed, '%Y-%m-%d %H:%M') AS d FROM raw.sources WHERE id = 's-web'");
    assert.deepEqual({ ...s }, { t: 's3', e: true, d: '2026-01-01 01:00' });
    const [a] = await warehouse("SELECT categories::VARCHAR AS c, file_size::INT AS f, source_id AS s FROM raw.assets WHERE id = 's-web/img/10.jpg'");
    assert.deepEqual({ ...a }, { c: '["hero"]', f: 20130, s: 's-web' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.assets WHERE media_kind = 'ANIMATION'"), 186);
  },
});
