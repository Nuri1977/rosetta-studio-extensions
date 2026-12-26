'use strict';
// End to end against recorded listmonk answers (tests/recorded/listmonkApi.js,
// sample data written by hand in the shape of listmonk's API reference, not
// captured from a real server): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// subscriber and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createListmonkApi, ORIGIN } = require('./recorded/listmonkApi');
const connector = require('../main');

const api = createListmonkApi();

runRecordedApiSuite({
  name: 'listmonk',
  type: 'source-listmonk',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: ' https://lists.example.com/ ', api_user: ` ${api.user} `, api_token: ` ${api.key} ` },
  badConfig: { url: 'https://lists.example.com', api_user: api.user, api_token: 'wrong' },
  badMessage: /listmonk refused the API user or token \(Invalid API credentials\)/,
  streams: ['subscribers', 'lists', 'campaigns', 'templates'],
  first: { subscribers: 240, lists: 1, campaigns: 1, templates: 1 },
  // Subscribers changed from an hour before the last one read (the last one
  // again, and the new one); the other streams whole.
  second: { subscribers: 2, lists: 1, campaigns: 1, templates: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/subscribers' && r.query.get('page') === '3'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.subscribers'), 241);
    const [s] = await warehouse("SELECT status AS s, json_extract_string(attribs, '$.city') AS c, json_extract_string(lists, '$[0].name') AS l FROM raw.subscribers WHERE id = 1");
    assert.deepEqual({ ...s }, { s: 'blocklisted', c: 'Skopje', l: 'Weekly' });
  },
});
