'use strict';
// End to end against recorded Redash answers (tests/recorded/redashApi.js,
// sample data written by hand in the shape of Redash's API documentation, not
// captured from a real server): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// query, an archived one and a triggered alert, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createRedashApi, ORIGIN } = require('./recorded/redashApi');
const connector = require('../main');

const api = createRedashApi();
const all = { queries: 300, dashboards: 7, alerts: 1, data_sources: 2, users: 12, groups: 2 };

runRecordedApiSuite({
  name: 'Redash',
  type: 'source-redash',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, server_url: `${ORIGIN}/` },
  badConfig: { api_key: 'wrong', server_url: ORIGIN },
  badMessage: /Redash refused the API key \(Couldn't find resource/,
  streams: Object.keys(all),
  first: all,
  // Every stream is read whole again.
  second: { ...all, queries: 301 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/queries' && r.query.get('page') === '2'));
    const [a] = await warehouse('SELECT state, query_id, last_triggered_at IS NOT NULL AS fired FROM raw.alerts WHERE id = 1');
    assert.deepEqual({ ...a, query_id: Number(a.query_id) }, { state: 'triggered', query_id: 1, fired: true });
    assert.equal(await n('SELECT count(*) AS n FROM raw.queries WHERE is_archived'), 1);
    assert.equal(await n('SELECT count(*) AS n FROM raw.queries WHERE schedule IS NOT NULL'), 60);
    assert.equal(await n("SELECT count(*) AS n FROM information_schema.columns WHERE table_schema = 'raw' AND column_name = 'api_key'"), 0);
  },
});
