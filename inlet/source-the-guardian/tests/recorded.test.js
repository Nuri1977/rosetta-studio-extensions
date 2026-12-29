'use strict';
// End to end against recorded Guardian answers (tests/recorded/guardianApi.js,
// sample data written by hand in the shape of the Open Platform documentation,
// not captured from the real API): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way),
// then two more changed stories and a second sync from the
// saved change time. Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createGuardianApi, ORIGIN, KEY } = require('./recorded/guardianApi');
const connector = require('../main');

const api = createGuardianApi();

runRecordedApiSuite({
  name: 'The Guardian',
  type: 'source-the-guardian',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: KEY, start_date: '2026-12-01' },
  badConfig: { api_key: 'wrong' },
  badMessage: /Invalid authentication credentials/,
  streams: ['content', 'sections', 'editions'],
  first: { content: 3, sections: 3, editions: 2 },
  second: { content: 3, sections: 3, editions: 2 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/search' && r.query.get('from-date') === '2026-12-22' && r.query.get('page') === '1'), 'goes on from the saved change time');
    const [h] = await warehouse('SELECT count(*)::INT AS n, max(last_modified)::VARCHAR AS t, max(word_count)::INT AS w FROM raw.content');
    assert.deepEqual({ ...h }, { n: 5, t: '2026-12-24 09:00:00+00', w: 604 });
    const [s] = await warehouse("SELECT web_title, editions FROM raw.sections WHERE id = 'sport'");
    assert.deepEqual({ ...s, editions: JSON.parse(s.editions) }, { web_title: 'Sport', editions: ['uk/sport', 'us/sport'] });
  },
});
