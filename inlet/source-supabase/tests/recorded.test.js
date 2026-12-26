'use strict';
// End to end against recorded Supabase answers (tests/recorded/supabaseApi.js,
// sample data written by hand in the shape of Supabase's Management API
// reference, not captured from a real account): check, discover, a first sync
// of every stream into a DuckDB warehouse (with one rate limit answer on the
// way), then a new Edge Function and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSupabaseApi, ORIGIN } = require('./recorded/supabaseApi');
const connector = require('../main');

const api = createSupabaseApi();

runRecordedApiSuite({
  name: 'Supabase',
  type: 'source-supabase',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { token: ` ${api.key} ` },
  badConfig: { token: 'wrong' },
  badMessage: /Supabase refused the personal access token \(Unauthorized\)/,
  streams: ['organizations', 'projects', 'functions', 'storage_buckets'],
  first: { organizations: 1, projects: 2, functions: 1, storage_buckets: 1 },
  // Every stream is read whole again, with the new function.
  second: { organizations: 1, projects: 2, functions: 2, storage_buckets: 1 },
  after: async ({ warehouse, requests }) => {
    assert.ok(!requests.some((r) => r.path === '/v1/projects/zyxwvutsrqponmlkjihg/storage/buckets'));
    const [p] = await warehouse("SELECT database_version AS v FROM raw.projects WHERE ref = 'abcdefghijklmnopqrst'");
    assert.equal(p.v, '15.8.1.040');
    const [f] = await warehouse("SELECT CAST(updated_at AS VARCHAR) LIKE '2026-02-01%' AS ok FROM raw.functions WHERE slug = 'send-receipt'");
    assert.equal(f.ok, true);
  },
});
