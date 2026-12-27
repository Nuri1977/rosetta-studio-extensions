'use strict';
// End to end against recorded Gotify answers (tests/recorded/gotifyApi.js,
// sample data written by hand in the shape of Gotify's API documentation, not
// captured from a real server): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// message, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createGotifyApi, ORIGIN } = require('./recorded/gotifyApi');
const connector = require('../main');

const api = createGotifyApi();
const all = { messages: 450, applications: 3, clients: 2, plugins: 1 };

runRecordedApiSuite({
  name: 'Gotify',
  type: 'source-gotify',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { client_token: ` ${api.token} `, server_url: `${ORIGIN}/` },
  badConfig: { client_token: 'wrong', server_url: ORIGIN },
  badMessage: /Gotify refused the client token \(you need to provide a valid access token/,
  streams: Object.keys(all),
  first: all,
  // Every stream is read whole again.
  second: { ...all, messages: 451 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/message' && r.query.get('since') === '51'));
    const [m] = await warehouse('SELECT application_id, priority FROM raw.messages WHERE id = 451');
    assert.deepEqual({ a: Number(m.application_id), p: Number(m.priority) }, { a: 2, p: 3 });
    assert.equal(await n("SELECT count(*) AS n FROM raw.clients WHERE last_used IS NOT NULL"), 2);
    assert.equal(await n("SELECT count(*) AS n FROM information_schema.columns WHERE table_schema = 'raw' AND column_name = 'token'"), 0);
  },
});
