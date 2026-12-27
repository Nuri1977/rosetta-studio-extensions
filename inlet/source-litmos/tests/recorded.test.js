'use strict';
// End to end against recorded Litmos answers (tests/recorded/litmosApi.js,
// sample data written by hand in the shape of Litmos' API documentation, not
// captured from a real account): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// and an edited user and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createLitmosApi, ORIGIN } = require('./recorded/litmosApi');
const connector = require('../main');

const api = createLitmosApi();

runRecordedApiSuite({
  name: 'Litmos',
  type: 'source-litmos',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, api_host: 'https://API.litmos.com/' },
  badConfig: { api_key: 'wrong' },
  badMessage: /Litmos \(api\.litmos\.com\) refused the API key \(Invalid API key\)/,
  streams: ['users', 'courses', 'teams', 'learning_paths'],
  first: { users: 2150, courses: 3, teams: 2, learning_paths: 1 },
  second: { users: 2151, courses: 3, teams: 2, learning_paths: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1.svc/users' && r.query.get('start') === '2000' && r.query.get('source') === 'rosetta-inlet'), 'pages with start');
    const [c] = await warehouse("SELECT for_sale AS f, price AS p, original_id AS o FROM raw.courses WHERE code = 'C-2'");
    assert.deepEqual({ ...c }, { f: true, p: 25.5, o: 1002n });
    assert.equal(await n("SELECT count(*) AS n FROM raw.users WHERE last_name = '3, renamed'"), 1);
    assert.equal(await n("SELECT count(*) AS n FROM raw.teams WHERE parent_team_id = 'T1'"), 1);
    assert.equal(await n('SELECT count(*) AS n FROM raw.users WHERE NOT active'), 215);
  },
});
