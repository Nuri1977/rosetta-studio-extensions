'use strict';
// End to end against recorded Smithsonian Open Access answers
// (tests/recorded/smithsonianApi.js, sample data written by hand in the shape
// of the Open Access API documentation, not captured from the real API):
// check, discover, a first sync of every stream into a DuckDB warehouse (with
// one rate limit answer on the way), then a new object and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSmithsonianApi, ORIGIN, KEY } = require('./recorded/smithsonianApi');
const connector = require('../main');

const api = createSmithsonianApi();

runRecordedApiSuite({
  name: 'Smithsonian Open Access',
  type: 'source-smithsonian',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${KEY} `, search_query: ' quilt ', category: 'history_culture', term_categories: 'unit_code, object_type' },
  badConfig: { api_key: 'wrong', search_query: 'quilt' },
  badMessage: /The Smithsonian API refused the key/,
  streams: ['objects', 'unit_stats', 'terms'],
  first: { objects: 2, unit_stats: 2, terms: 5 },
  second: { objects: 3, unit_stats: 2, terms: 5 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/openaccess/api/v1.0/category/history_culture/search' && r.query.get('q') === 'quilt'), 'searches the chosen category');
    const [o] = await warehouse("SELECT title, record_id, media_count, metadata_usage, last_time_updated::VARCHAR AS t, topics::VARCHAR AS topics FROM raw.objects WHERE id = 'edanmdm-nmah_3'");
    assert.deepEqual({ ...o }, { title: 'Log cabin quilt', record_id: 'nmah_3', media_count: 1n, metadata_usage: 'CC0', t: '2025-12-28 05:33:20+00', topics: '["Textiles"]' });
  },
});
