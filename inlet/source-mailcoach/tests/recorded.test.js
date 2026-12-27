'use strict';
// End to end against recorded Mailcoach answers (tests/recorded/mailcoachApi.js,
// sample data written by hand in the shape of Mailcoach's API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new subscriber and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createMailcoachApi, ORIGIN } = require('./recorded/mailcoachApi');
const connector = require('../main');

const api = createMailcoachApi();

runRecordedApiSuite({
  name: 'Mailcoach',
  type: 'source-mailcoach',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_url: `${ORIGIN}/api/`, api_token: ` ${api.token} ` },
  badConfig: { api_url: `${ORIGIN}/api`, api_token: 'wrong' },
  badMessage: /Mailcoach refused the API token \(Unauthenticated\.\)/,
  streams: ['email_lists', 'subscribers', 'tags', 'campaigns', 'templates'],
  first: { email_lists: 2, subscribers: 41, tags: 1, campaigns: 1, templates: 1 },
  second: { email_lists: 2, subscribers: 42, tags: 1, campaigns: 1, templates: 1 },
  after: async ({ n, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/email-lists/l1/subscribers' && r.query.get('page') === '3'));
    assert.equal(await n("SELECT count(*) AS n FROM raw.subscribers WHERE email_list_uuid = 'l2'"), 2);
  },
});
