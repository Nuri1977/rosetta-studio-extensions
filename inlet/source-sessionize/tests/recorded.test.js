'use strict';
// End to end against recorded Sessionize answers (tests/recorded/sessionizeApi.js,
// sample data written by hand in the shape of Sessionize's API documentation,
// not captured from a real event): check, discover, a first sync into DuckDB,
// then a new session and a changed speaker, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSessionizeApi, ORIGIN } = require('./recorded/sessionizeApi');
const connector = require('../main');

const api = createSessionizeApi();

runRecordedApiSuite({
  name: 'Sessionize',
  type: 'source-sessionize',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { endpoint_id: ` https://sessionize.com/api/v2/${api.id} ` },
  badConfig: { endpoint_id: 'zzzz9999' },
  badMessage: /Sessionize has no JSON endpoint with that ID/,
  streams: ['sessions', 'speakers', 'rooms', 'categories', 'questions'],
  first: { sessions: 15, speakers: 12, rooms: 2, categories: 1, questions: 1 },
  // Every stream is read whole again, with the new session.
  second: { sessions: 16, speakers: 12, rooms: 2, categories: 1, questions: 1 },
  after: async ({ n, warehouse }) => {
    assert.equal(await n('SELECT count(*) AS n FROM raw.sessions WHERE is_service_session'), 1);
    const [s] = await warehouse("SELECT room_id::INT AS r, starts_at IS NOT NULL AS t FROM raw.sessions WHERE id = '102'");
    assert.deepEqual({ ...s }, { r: 32, t: true });
    const [p] = await warehouse("SELECT tag_line AS t, is_top_speaker AS top FROM raw.speakers WHERE first_name = 'Ana1'");
    assert.deepEqual({ ...p }, { t: 'Staff engineer at Example', top: true });
  },
});
