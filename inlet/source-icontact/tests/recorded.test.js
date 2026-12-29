'use strict';
// End to end against recorded iContact answers (tests/recorded/icontactApi.js,
// sample data written by hand in the shape of the iContact API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// five new contacts and a second full read.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createIcontactApi, ORIGIN } = require('./recorded/icontactApi');
const connector = require('../main');

const api = createIcontactApi();

runRecordedApiSuite({
  name: 'iContact',
  type: 'source-icontact',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { app_id: ' app-77 ', username: 'kim@example.com', app_password: 'appPass!', account_id: '1234', client_folder_id: ' 5678 ' },
  badConfig: { app_id: 'app-77', username: 'kim@example.com', app_password: 'wrong', account_id: '1234', client_folder_id: '5678' },
  badMessage: /iContact refused the application ID, user name and password \(Authorization failed\)/,
  streams: ['contacts', 'lists', 'subscriptions', 'segments', 'campaigns', 'messages'],
  first: { contacts: 1210, lists: 2, subscriptions: 30, segments: 1, campaigns: 1, messages: 3 },
  second: { contacts: 1215, lists: 2, subscriptions: 30, segments: 1, campaigns: 1, messages: 3 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path.endsWith('/contacts') && r.query.get('offset') === '1000'), 'pages by offset');
    assert.equal(await n('SELECT count(*) AS n FROM raw.contacts'), 1215);
    const [c] = await warehouse("SELECT bounce_count::INT AS b, strftime(create_date, '%Y-%m-%d %H:%M') AS d FROM raw.contacts WHERE contact_id = '3050'");
    assert.deepEqual({ ...c }, { b: 3, d: '2026-04-02 01:00' });
  },
});
