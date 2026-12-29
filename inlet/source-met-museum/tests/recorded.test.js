'use strict';
// End to end against a recorded Met collection API (tests/recorded/metMuseumApi.js,
// sample data written by hand in the shape of the documented API, not captured
// from the real service): check, discover, a first sync into a DuckDB warehouse
// (a listed object that is gone is skipped), then a new object and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createMetMuseumApi, ORIGIN } = require('./recorded/metMuseumApi');
const connector = require('../main');

const api = createMetMuseumApi();

runRecordedApiSuite({
  name: 'The Met Collection',
  type: 'source-met-museum',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { department_ids: '11' },
  streams: ['departments', 'object_ids', 'objects'],
  first: { departments: 2, object_ids: 3, objects: 2 },
  second: { departments: 2, object_ids: 4, objects: 3 },
  after: async ({ warehouse }) => {
    const rows = await warehouse('SELECT object_id::INTEGER AS id, title, gallery_number, is_highlight, object_begin_date::INTEGER AS y FROM raw.objects ORDER BY object_id');
    assert.deepEqual(rows.map((r) => r.id), [436524, 437980, 438722]);
    assert.deepEqual(rows[1], { id: 437980, title: 'Cypresses', gallery_number: '825', is_highlight: true, y: 1889 });
    const t = await warehouse('SELECT tags FROM raw.objects WHERE object_id = 436524');
    assert.equal(JSON.parse(t[0].tags)[0].term, 'Landscapes');
  },
});
