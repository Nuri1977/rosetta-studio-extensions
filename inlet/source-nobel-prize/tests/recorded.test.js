'use strict';
// End to end against recorded Nobel Prize answers
// (tests/recorded/nobel-prizeApi.js, sample data written by hand in the shape
// of the Nobel Prize API 2.1 documentation, not captured from the real
// service): check, discover, a first sync of 30 years of prizes into a DuckDB
// warehouse (paging), then a new year of prizes and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createNobelPrizeApi, ORIGIN } = require('./recorded/nobel-prizeApi');
const connector = require('../main');

const api = createNobelPrizeApi();

runRecordedApiSuite({
  name: 'Nobel Prize',
  type: 'source-nobel-prize',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: {},
  badConfig: { from_year: 1850 },
  badMessage: /first Nobel Prizes/,
  streams: ['nobel_prizes', 'prize_laureates', 'laureates'],
  first: { nobel_prizes: 150, prize_laureates: 291, laureates: 291 },
  second: { nobel_prizes: 155, prize_laureates: 296, laureates: 296 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/2.1/nobelPrizes' && r.query.get('offset') === '100' && r.query.get('limit') === '100'), 'reads the second page');
    assert.equal(await n("SELECT count(*) AS n FROM raw.nobel_prizes WHERE category_code = 'med'"), 31);
    const [p] = await warehouse("SELECT category, laureate_count, prize_amount FROM raw.nobel_prizes WHERE award_year = 2000 AND category_code = 'pea'");
    assert.deepEqual({ ...p }, { category: 'Peace', laureate_count: 1n, prize_amount: 9002000n });
    const [o] = await warehouse("SELECT kind, org_name, founded_country FROM raw.laureates WHERE org_name = 'Sample Peace Group 2000'");
    assert.deepEqual({ ...o }, { kind: 'organization', org_name: 'Sample Peace Group 2000', founded_country: 'Switzerland' });
    const [l] = await warehouse("SELECT portion, motivation FROM raw.prize_laureates WHERE laureate_id = '501'");
    assert.deepEqual({ ...l }, { portion: '1/2', motivation: 'for sample discovery 501' });
  },
});
