'use strict';
// End to end against recorded Baserow answers (tests/recorded/baserowApi.js,
// sample data written by hand in the shape of Baserow's API reference, not
// captured from a real workspace): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new row and a second sync. Only tables 11 and 12 are picked.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBaserowApi, ORIGIN } = require('./recorded/baserowApi');
const connector = require('../main');

const api = createBaserowApi();

runRecordedApiSuite({
  name: 'Baserow',
  type: 'source-baserow',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: 'https://api.baserow.io/', token: ` ${api.key} `, table_ids: '11, 12' },
  badConfig: { token: 'wrong' },
  badMessage: /Baserow refused the database token \(The token does not exist\.\)/,
  streams: ['tables', 'fields', 'rows'],
  first: { tables: 2, fields: 3, rows: 451 },
  // Every stream is read whole again, with the new row.
  second: { tables: 2, fields: 3, rows: 452 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/database/rows/table/11/' && r.query.get('page') === '3'));
    assert.ok(!requests.some((r) => r.path.includes('/99/')));
    assert.equal(await n('SELECT count(*) AS n FROM raw.rows WHERE table_id = 11'), 451);
    const [r] = await warehouse("SELECT json_extract_string(data, '$.Name') AS n, json_extract_string(data, '$.Tier.value') AS t FROM raw.rows WHERE table_id = 11 AND id = 1");
    assert.deepEqual({ ...r }, { n: 'Customer 0', t: 'Gold' });
  },
});
