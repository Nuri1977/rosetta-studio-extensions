'use strict';
// End to end against recorded Europeana answers (tests/recorded/europeanaApi.js,
// sample data written by hand in the shape of the Search API documentation,
// not captured from the real API): check, discover, a first sync of both
// streams into a DuckDB warehouse (two pages through the cursor, with one rate
// limit answer on the way), then a new record and a second sync that starts
// from the saved update time.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createEuropeanaApi, ORIGIN, KEY } = require('./recorded/europeanaApi');
const connector = require('../main');

const api = createEuropeanaApi();

runRecordedApiSuite({
  name: 'Europeana',
  type: 'source-europeana',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${KEY} `, query: 'Vermeer', type: 'IMAGE', start_date: '2026-01-01' },
  badConfig: { api_key: 'wrong', query: 'x' },
  badMessage: /Europeana refused the API key/,
  streams: ['items', 'facet_counts'],
  first: { items: 3, facet_counts: 3 },
  second: { items: 2, facet_counts: 3 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.query.get('cursor') && r.query.get('cursor') !== '*'), 'follows the cursor');
    assert.ok(requests.some((r) => r.query.get('qf') === 'timestamp_update:[2026-09-09T12:00:00.000Z TO *] AND TYPE:IMAGE'), 'goes on from the saved time');
    const [i] = await warehouse("SELECT count(*)::INT AS n, max(timestamp_update)::VARCHAR AS u FROM raw.items");
    assert.deepEqual({ ...i }, { n: 4, u: '2026-12-01 00:00:00+00' });
    const [t] = await warehouse("SELECT title, creator, country FROM raw.items WHERE id = '/2021672/resource_2'");
    assert.deepEqual({ ...t }, { title: 'Made-up work 2', creator: null, country: 'Netherlands' });
  },
});
