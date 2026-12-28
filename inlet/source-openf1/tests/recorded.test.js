'use strict';
// End to end against recorded OpenF1 answers (tests/recorded/openf1Api.js,
// sample data written by hand in the shape of the OpenF1 documentation, not
// captured from the real API): check (and a season with no data), discover,
// a first sync of every stream into a DuckDB warehouse (with one rate limit
// answer on the way) that skips a session still to come, then that session
// held and a second sync. Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createOpenF1Api, ORIGIN } = require('./recorded/openf1Api');
const connector = require('../main');

const api = createOpenF1Api();

runRecordedApiSuite({
  name: 'OpenF1',
  type: 'source-openf1',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { years: '2025' },
  badConfig: { years: '1990' },
  badMessage: /OpenF1 has no meetings in 1990 \(No results found\.\)/,
  streams: ['meetings', 'sessions', 'drivers', 'session_results'],
  first: { meetings: 2, sessions: 3, drivers: 4, session_results: 4 },
  second: { meetings: 2, sessions: 3, drivers: 6, session_results: 6 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/session_result' && r.query.get('session_key') === '9003'), 'reads a session once it is held');
    const [q] = await warehouse('SELECT position, duration, gap_to_leader FROM raw.session_results WHERE session_key = 9001 AND driver_number = 4');
    assert.deepEqual({ ...q, duration: JSON.parse(q.duration), gap_to_leader: JSON.parse(q.gap_to_leader) }, { position: 2n, duration: [76.9, 76.4, 76.1], gap_to_leader: [0, 0.1, 0.2] });
    const [r] = await warehouse('SELECT points, number_of_laps FROM raw.session_results WHERE session_key = 9002 AND driver_number = 1');
    assert.deepEqual({ ...r }, { points: 25, number_of_laps: 57n });
    const [d] = await warehouse("SELECT team_name, name_acronym FROM raw.drivers WHERE session_key = 9002 AND driver_number = 4");
    assert.deepEqual({ ...d }, { team_name: 'McLaren', name_acronym: 'NOR' });
  },
});
