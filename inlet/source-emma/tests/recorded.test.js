'use strict';
// End to end against recorded Emma answers (tests/recorded/emmaApi.js, sample
// data written by hand in the shape of Emma's API documentation, not captured
// from a real account): check, discover, a first sync of every stream into a
// DuckDB warehouse (with one rate limit answer on the way), then a new and an
// edited member and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createEmmaApi, ORIGIN } = require('./recorded/emmaApi');
const connector = require('../main');

const api = createEmmaApi();

runRecordedApiSuite({
  name: 'Emma',
  type: 'source-emma',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { account_id: ` ${api.account} `, public_key: api.pub, private_key: ` ${api.key} ` },
  badConfig: { account_id: api.account, public_key: api.pub, private_key: 'wrong' },
  badMessage: /Emma refused the API keys for account 1746 \(Unauthorized\)/,
  streams: ['members', 'groups', 'mailings', 'fields'],
  first: { members: 1150, groups: 3, mailings: 4, fields: 3 },
  second: { members: 1151, groups: 3, mailings: 4, fields: 3 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/1746/members' && r.query.get('start') === '1000' && r.query.get('end') === '1500'), 'pages with start and end');
    const [m] = await warehouse("SELECT status AS s, strftime(member_since, '%Y-%m-%d %H:%M') AS t, json_extract_string(fields, '$.last_name') AS l FROM raw.members WHERE member_id = 2010");
    assert.deepEqual({ ...m }, { s: 'active', t: '2026-01-01 00:10', l: '10' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.members WHERE json_extract_string(fields, '$.last_name') = '3, renamed'"), 1);
    assert.equal(await n('SELECT count(*) AS n FROM raw.mailings WHERE send_finished IS NULL'), 1);
    assert.equal(await n("SELECT count(*) AS n FROM raw.groups WHERE group_type = 't'"), 1);
  },
});
