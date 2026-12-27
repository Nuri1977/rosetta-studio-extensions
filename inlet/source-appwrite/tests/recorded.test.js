'use strict';
// End to end against recorded Appwrite answers (tests/recorded/appwriteApi.js,
// sample data written by hand in the shape of Appwrite's server REST API
// reference, not captured from a real project): check, discover, a first sync
// of every stream into a DuckDB warehouse (three pages of users, with one 503
// answer on the way), then a new user and a blocked one, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createAppwriteApi, ORIGIN } = require('./recorded/appwriteApi');
const connector = require('../main');

const api = createAppwriteApi();

runRecordedApiSuite({
  name: 'Appwrite',
  type: 'source-appwrite',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { endpoint: `${ORIGIN}/v1/`, project_id: ` ${api.project} `, api_key: ` ${api.key} ` },
  badConfig: { endpoint: `${ORIGIN}/v1`, project_id: api.project, api_key: 'wrong' },
  badMessage: /Appwrite refused the API key \(The current user or API key does not have the required scopes/,
  streams: ['users', 'teams', 'databases', 'collections', 'buckets', 'functions'],
  first: { users: 250, teams: 1, databases: 2, collections: 2, buckets: 1, functions: 1 },
  // Every stream is read whole each time.
  second: { users: 251, teams: 1, databases: 2, collections: 2, buckets: 1, functions: 1 },
  after: async ({ warehouse, n }) => {
    const [u] = await warehouse("SELECT status, labels->>0 AS label, email_verification AS v FROM raw.users WHERE id = 'u00001'");
    assert.deepEqual(u, { status: false, label: 'vip', v: false });
    assert.equal(await n('SELECT count(*) AS n FROM raw.users WHERE NOT status'), 17);
    const [c] = await warehouse("SELECT database_id, attributes->0->>'key' AS a FROM raw.collections WHERE id = 'orders'");
    assert.deepEqual(c, { database_id: 'main', a: 'total' });
  },
});
