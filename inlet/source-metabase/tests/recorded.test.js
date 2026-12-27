'use strict';
// End to end against recorded Metabase answers (tests/recorded/metabaseApi.js,
// sample data written by hand in the shape of Metabase's API documentation,
// not captured from a real server): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new question and an archived one, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createMetabaseApi, ORIGIN } = require('./recorded/metabaseApi');
const connector = require('../main');

const api = createMetabaseApi();
const all = { cards: 40, dashboards: 6, collections: 3, databases: 2, tables: 9, users: 130 };

runRecordedApiSuite({
  name: 'Metabase',
  type: 'source-metabase',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, server_url: `${ORIGIN}/api` },
  badConfig: { api_key: 'wrong', server_url: ORIGIN },
  badMessage: /Metabase refused the API key \(Unauthenticated\)/,
  streams: Object.keys(all),
  first: all,
  // Every stream is read whole again.
  second: { ...all, cards: 41 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/user' && r.query.get('offset') === '100'));
    const [c] = await warehouse("SELECT view_count, archived, json_extract(dataset_query, '$.database') AS db FROM raw.cards WHERE id = 1");
    assert.deepEqual({ v: Number(c.view_count), a: c.archived, db: Number(c.db) }, { v: 77, a: true, db: 2 });
    assert.equal(await n("SELECT count(*) AS n FROM raw.cards WHERE type = 'model'"), 4);
    assert.equal(await n("SELECT count(*) AS n FROM raw.collections WHERE authority_level = 'official'"), 1);
    assert.equal(await n('SELECT count(*) AS n FROM raw.users WHERE NOT is_active'), 1);
  },
});
