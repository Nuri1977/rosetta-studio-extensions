'use strict';
// End to end against recorded Transport for London answers (tests/recorded/tflApi.js,
// sample data written by hand in the shape of the TfL Unified API
// documentation, not captured from the real API): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on
// the way), then a delay on one line and a locked station and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createTflApi, ORIGIN } = require('./recorded/tflApi');
const connector = require('../main');

const api = createTflApi();

runRecordedApiSuite({
  name: 'Transport for London',
  type: 'source-tfl',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { modes: 'Tube, dlr', app_key: 'test-key' },
  badConfig: { modes: 'hovercraft' },
  badMessage: /mode id is not recognised: hovercraft/,
  streams: ['lines', 'line_statuses', 'bike_points'],
  first: { lines: 3, line_statuses: 3, bike_points: 2 },
  second: { lines: 3, line_statuses: 4, bike_points: 2 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.filter((r) => r.path === '/BikePoint').every((r) => r.query.get('app_key') === 'test-key'), 'sends the app key');
    const rows = await warehouse("SELECT position, status_severity_description AS s, valid_to::VARCHAR AS t FROM raw.line_statuses WHERE line_id = 'central' ORDER BY position");
    assert.deepEqual(rows.map((r) => ({ ...r })), [{ position: 0n, s: 'Minor Delays', t: '2026-12-28 12:00:00+00' }, { position: 1n, s: 'Good Service', t: null }]);
    const [b] = await warehouse("SELECT bikes, e_bikes, docks, locked FROM raw.bike_points WHERE id = 'BikePoints_2'");
    assert.deepEqual({ ...b }, { bikes: 7n, e_bikes: 1n, docks: 19n, locked: true });
  },
});
