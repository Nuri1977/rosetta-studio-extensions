'use strict';
// End to end against recorded Mindbody answers (tests/recorded/mindbodyApi.js,
// sample data written by hand in the shape of Mindbody's Public API v6
// reference, not captured from a real site): check, discover, a first sync of
// every stream into a DuckDB warehouse (with one rate limit answer on the
// way), then a new and a cancelled class and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createMindbodyApi, ORIGIN } = require('./recorded/mindbodyApi');
const connector = require('../main');

const api = createMindbodyApi();

runRecordedApiSuite({
  name: 'Mindbody',
  type: 'source-mindbody',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, site_id: ` ${api.site} ` },
  badConfig: { api_key: 'wrong', site_id: api.site },
  badMessage: /Mindbody refused the API key or site ID \(Invalid API key or site\)/,
  streams: ['locations', 'programs', 'session_types', 'class_descriptions', 'classes', 'staff'],
  first: { locations: 2, programs: 3, session_types: 2, class_descriptions: 2, classes: 300, staff: 3 },
  second: { locations: 2, programs: 3, session_types: 2, class_descriptions: 2, classes: 301, staff: 3 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path.endsWith('/class/classes') && r.query.get('request.offset') === '0'), 'pages by offset');
    assert.ok(requests.every((r) => !r.headers.authorization), 'sends no staff token when none is set');
    const [c] = await warehouse("SELECT class_name AS c, staff_name AS s, location_id AS l, total_booked AS b FROM raw.classes WHERE id = 5001");
    assert.deepEqual({ ...c }, { c: 'Mat Pilates', s: 'Teach2 S.', l: 2n, b: 1n });
    assert.equal(await n('SELECT count(*) AS n FROM raw.classes WHERE id = 5004 AND is_canceled'), 1);
    assert.equal(await n("SELECT count(*) AS n FROM raw.programs WHERE schedule_type = 'Appointment'"), 1);
  },
});
