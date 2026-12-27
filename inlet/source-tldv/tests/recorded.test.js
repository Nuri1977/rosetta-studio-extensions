'use strict';
// End to end against recorded tl;dv answers (tests/recorded/tldvApi.js, sample
// data written by hand in the shape of tl;dv's public API documentation, not
// captured from a real workspace): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way),
// then two new meetings and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createTldvApi, ORIGIN } = require('./recorded/tldvApi');
const connector = require('../main');

const api = createTldvApi();

runRecordedApiSuite({
  name: 'tl;dv',
  type: 'source-tldv',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, start_date: '2025-06-01' },
  badConfig: { api_key: 'wrong' },
  badMessage: /tl;dv refused the API key \(Invalid API key\)/,
  streams: ['meetings', 'transcript_lines'],
  first: { meetings: 60, transcript_lines: 120 },
  second: { meetings: 3, transcript_lines: 4 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1alpha1/meetings' && r.query.get('page') === '2'), 'pages with page');
    const [m] = await warehouse("SELECT organizer_email AS e, duration AS d, strftime(happened_at, '%Y-%m-%d') AS h FROM raw.meetings WHERE id = 'm0062'");
    assert.deepEqual({ ...m }, { e: 'nia@co.example', d: 1862, h: '2026-03-04' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.transcript_lines WHERE meeting_id = 'm0062' AND speaker = 'Leo Wu'"), 1);
  },
});
