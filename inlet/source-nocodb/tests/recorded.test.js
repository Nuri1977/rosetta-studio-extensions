'use strict';
// End to end against recorded NocoDB answers (tests/recorded/nocodbApi.js,
// sample data written by hand in the shape of NocoDB's API reference, not
// captured from a real workspace): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new record and a second sync. Only the Sales base is picked.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createNocoDbApi, ORIGIN } = require('./recorded/nocodbApi');
const connector = require('../main');

const api = createNocoDbApi();

runRecordedApiSuite({
  name: 'NocoDB',
  type: 'source-nocodb',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: 'https://app.nocodb.com/', token: ` ${api.key} `, base_ids: ' p_sales ' },
  badConfig: { token: 'wrong' },
  badMessage: /NocoDB refused the API token \(Invalid token\)/,
  streams: ['bases', 'tables', 'records'],
  first: { bases: 1, tables: 2, records: 251 },
  // Every stream is read whole again, with the new record.
  second: { bases: 1, tables: 2, records: 252 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v2/tables/m_deals/records' && r.query.get('offset') === '200'));
    assert.ok(!requests.some((r) => r.path.includes('p_hr')));
    assert.equal(await n("SELECT count(*) AS n FROM raw.records WHERE table_id = 'm_deals'"), 251);
    const [r] = await warehouse("SELECT json_extract_string(data, '$.Stage') AS s, json_extract_string(data, '$.Tags') AS t, year(created_at) AS y FROM raw.records WHERE table_id = 'm_deals' AND id = '1'");
    assert.deepEqual({ ...r }, { s: 'Open', t: 'vip,renewal', y: 2026n });
  },
});
