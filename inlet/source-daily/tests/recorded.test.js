'use strict';
// End to end against recorded Daily answers (tests/recorded/dailyApi.js, sample
// data written by hand in the shape of Daily's REST API reference, not
// captured from a real domain): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one busy answer on the way), then a new
// meeting and room and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createDailyApi, ORIGIN } = require('./recorded/dailyApi');
const connector = require('../main');

const api = createDailyApi();

runRecordedApiSuite({
  name: 'Daily',
  type: 'source-daily',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, start_date: '2026-12-01' },
  badConfig: { api_key: 'wrong' },
  badMessage: /Daily refused the API key/,
  streams: ['rooms', 'recordings', 'meetings', 'meeting_participants'],
  first: { rooms: 3, recordings: 2, meetings: 3, meeting_participants: 5 },
  // Meetings from the newest one seen (read again) on; participants from the
  // newest meeting that had any (Dec 21), so that meeting is read again too.
  second: { rooms: 4, recordings: 2, meetings: 2, meeting_participants: 4 },
  after: async ({ warehouse }) => {
    const rows = await warehouse('SELECT meeting_id, count(*)::INTEGER AS n FROM raw.meeting_participants GROUP BY 1 ORDER BY 1');
    assert.deepEqual(rows, [{ meeting_id: 'mtg-0001', n: 3 }, { meeting_id: 'mtg-0002', n: 2 }, { meeting_id: 'mtg-0004', n: 2 }]);
    const [m] = await warehouse("SELECT start_time::VARCHAR AS t FROM raw.meetings WHERE id = 'mtg-0001'");
    assert.match(m.t, /^2026-12-20 09:00:00/);
  },
});
