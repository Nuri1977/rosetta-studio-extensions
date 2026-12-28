'use strict';
// End to end against recorded DPLA answers (tests/recorded/dplaApi.js,
// sample data written by hand in the shape of the DPLA API v2 documentation,
// not captured from the real service): check, discover, a first sync of one
// hub's images and their subjects into a DuckDB warehouse (paging), then new
// items and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createDplaApi, ORIGIN, KEY } = require('./recorded/dplaApi');
const connector = require('../main');

const api = createDplaApi();
const subjects = (n) => 2 * n - Math.floor((n + 2) / 5); // n odd items; one subject when the number ends in 5

runRecordedApiSuite({
  name: 'DPLA',
  type: 'source-dpla',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: KEY, provider: 'Smithsonian Institution', type: 'image' },
  badConfig: { api_key: 'not-a-key', type: 'image' },
  badMessage: /32 letters and digits/,
  streams: ['items', 'item_subjects'],
  first: { items: 550, item_subjects: subjects(550) },
  second: { items: 560, item_subjects: subjects(560) },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.query.get('page') === '2' && r.query.get('page_size') === '500' && r.query.get('provider.name') === 'Smithsonian Institution'), 'filters by hub and reads the second page');
    const [i] = await warehouse("SELECT title, display_date, creator, language, data_provider FROM raw.items WHERE is_shown_at = 'https://example.org/items/3'");
    assert.equal(i.title, 'Sample photograph 3');
    assert.equal(i.display_date, '1898');
    assert.deepEqual(JSON.parse(i.language), ['English']);
    assert.equal(i.data_provider, 'Sample Library 3');
    assert.equal(await n("SELECT count(*) AS n FROM raw.item_subjects WHERE subject = 'Weasels'"), 560);
  },
});
