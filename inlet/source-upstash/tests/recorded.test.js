'use strict';
// End to end against recorded Upstash answers (tests/recorded/upstashApi.js,
// sample data written by hand in the shape of the Upstash Developer API
// documentation, not captured from a real account): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on
// the way), then a new database and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createUpstashApi, ORIGIN } = require('./recorded/upstashApi');
const connector = require('../main');

const api = createUpstashApi();

runRecordedApiSuite({
  name: 'Upstash',
  type: 'source-upstash',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { email: ` ${api.email}`, api_key: ` ${api.key} ` },
  badConfig: { email: api.email, api_key: 'wrong' },
  badMessage: /Upstash refused the email or API key \(Unauthorized\)/,
  streams: ['redis_databases', 'vector_indexes', 'teams'],
  first: { redis_databases: 2, vector_indexes: 1, teams: 1 },
  // Every stream is read whole again, with the new database.
  second: { redis_databases: 3, vector_indexes: 1, teams: 1 },
  after: async ({ n, warehouse }) => {
    assert.equal(await n('SELECT count(*) AS n FROM raw.redis_databases WHERE daily_backup_enabled'), 1);
    const [r] = await warehouse("SELECT dimension_count::INTEGER AS d, strftime(creation_time::TIMESTAMPTZ AT TIME ZONE 'UTC', '%Y-%m-%d') AS c FROM raw.vector_indexes");
    assert.deepEqual({ ...r }, { d: 384, c: '2026-01-02' });
    const cols = (await warehouse("SELECT column_name AS c FROM information_schema.columns WHERE table_name = 'redis_databases'")).map((x) => x.c);
    assert.ok(!cols.includes('password') && !cols.includes('rest_token'));
  },
});
