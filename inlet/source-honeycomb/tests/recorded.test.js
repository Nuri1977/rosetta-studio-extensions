'use strict';
// End to end against recorded Honeycomb answers
// (tests/recorded/honeycombApi.js, sample data written by hand in the shape of
// Honeycomb's API documentation, not captured from a real account): check,
// discover, a first sync of every stream into a DuckDB warehouse (with one rate
// limit answer on the way), then a new marker and column, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createHoneycombApi, ORIGIN } = require('./recorded/honeycombApi');
const connector = require('../main');

const api = createHoneycombApi();

runRecordedApiSuite({
  name: 'Honeycomb',
  type: 'source-honeycomb',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, region: 'US' },
  badConfig: { api_key: 'wrong', region: 'US' },
  badMessage: /Honeycomb refused the API key \(unknown API key - check your credentials\)/,
  streams: ['datasets', 'columns', 'boards', 'triggers', 'markers'],
  first: { datasets: 3, columns: 9, boards: 2, triggers: 2, markers: 3 },
  // Lists are not paged and have no changed-since filter, so every stream is read whole again.
  second: { datasets: 3, columns: 10, boards: 2, triggers: 2, markers: 4 },
  after: async ({ n, warehouse }) => {
    const [tr] = await warehouse("SELECT threshold_op AS op, CAST(threshold_value AS INTEGER) AS v FROM raw.triggers WHERE id = 'tr1'");
    assert.deepEqual(tr, { op: '>', v: 1500 });
    const [mk] = await warehouse("SELECT dataset, strftime(start_time, '%Y') AS y FROM raw.markers WHERE id = 'mk3'");
    assert.deepEqual(mk, { dataset: 'checkout', y: '2026' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.columns WHERE dataset = 'checkout'"), 4);
  },
});
