'use strict';
// End to end against recorded MediaWiki answers (tests/recorded/mediawikiApi.js,
// sample data written by hand in the shape of the Action API's documentation,
// not captured from a real wiki): check, discover, a first sync of every
// stream into a DuckDB warehouse (two pages of recent changes, with one 503
// answer on the way), then a new change and a new log event, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createMediawikiApi, ORIGIN } = require('./recorded/mediawikiApi');
const connector = require('../main');

const api = createMediawikiApi();

runRecordedApiSuite({
  name: 'MediaWiki',
  type: 'source-mediawiki',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/w/api.php`, access_token: ` ${api.key} ` },
  badConfig: { url: `${ORIGIN}/w/`, access_token: 'wrong' },
  badMessage: /The wiki refused the request: The authorization headers in your request are not valid/,
  streams: ['recent_changes', 'log_events', 'pages', 'categories', 'users'],
  first: { recent_changes: 520, log_events: 4, pages: 3, categories: 2, users: 3 },
  // Changes and log events from the last one saved (read again) plus the new one.
  second: { recent_changes: 2, log_events: 2, pages: 3, categories: 2, users: 3 },
  after: async ({ warehouse, n }) => {
    assert.equal(await n('SELECT count(*) AS n FROM raw.recent_changes'), 521);
    const [c] = await warehouse('SELECT title, "user", minor, oldlen::INTEGER AS oldlen, newlen::INTEGER AS newlen FROM raw.recent_changes WHERE rcid = 5001');
    assert.deepEqual(c, { title: 'Page 1', user: 'Ana', minor: true, oldlen: 101, newlen: 111 });
    assert.equal(await n('SELECT count(*) AS n FROM raw.log_events'), 5);
    assert.equal(await n("SELECT count(*) AS n FROM raw.users WHERE list_contains(from_json(groups, '[\"VARCHAR\"]'), 'sysop')"), 1);
  },
});
