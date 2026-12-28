'use strict';
// End to end against recorded Knock answers (tests/recorded/knockApi.js, sample
// data written by hand in the shape of Knock's API reference, not captured
// from a real account): check, discover, a first sync of every stream into a
// DuckDB warehouse (with one rate limit answer on the way), then a new user
// and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createKnockApi, ORIGIN } = require('./recorded/knockApi');
const connector = require('../main');

const api = createKnockApi();

runRecordedApiSuite({
  name: 'Knock',
  type: 'source-knock',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /Knock refused the API key \(The API key provided is invalid\)/,
  streams: ['users', 'tenants', 'messages'],
  first: { users: 60, tenants: 1, messages: 3 },
  // No incremental reads: every stream is read whole again, with the new user.
  second: { users: 61, tenants: 1, messages: 3 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/users' && r.query.get('after') === 'user-50'));
    assert.equal(await n("SELECT count(*) AS n FROM raw.messages WHERE recipient_collection = 'rooms' AND recipient_id = 'acme-room'"), 1);
    assert.equal(await n("SELECT count(*) AS n FROM raw.users WHERE phone_number = '+15555550101'"), 1);
    const [m] = await warehouse("SELECT status, recipient_id AS ri, source_key AS k, json_extract_string(engagement_statuses, '$[1]') AS e, read_at IS NOT NULL AS r FROM raw.messages WHERE id = '2Fmsg2'");
    assert.deepEqual({ ...m }, { status: 'delivered', ri: 'user-2', k: 'new-comment', e: 'read', r: true });
    const [t] = await warehouse("SELECT name, json_extract_string(settings, '$.branding.primary_color') AS c FROM raw.tenants WHERE id = 'acme'");
    assert.deepEqual({ ...t }, { name: 'Acme', c: '#000000' });
  },
});
