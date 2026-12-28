'use strict';
// End to end against recorded Telerivet answers (tests/recorded/telerivetApi.js,
// sample data written by hand in the shape of the Telerivet API documentation,
// not captured from a real project): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// eight new messages and a second sync from the saved time_created.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createTelerivetApi, ORIGIN, T0 } = require('./recorded/telerivetApi');
const connector = require('../main');

const api = createTelerivetApi();

runRecordedApiSuite({
  name: 'Telerivet',
  type: 'source-telerivet',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ' tr-key-123 ', project_id: 'PJ2a8b' },
  badConfig: { api_key: 'wrong', project_id: 'PJ2a8b' },
  badMessage: /Telerivet refused the API key/,
  streams: ['messages', 'contacts', 'groups', 'phones', 'services'],
  first: { messages: 1100, contacts: 20, groups: 2, phones: 1, services: 1 },
  second: { messages: 9, contacts: 20, groups: 2, phones: 1, services: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path.endsWith('/messages') && r.query.get('time_created[min]') === String(T0 + 1099 * 600)), 'reads from the saved time');
    assert.equal(await n('SELECT count(*) AS n FROM raw.messages'), 1108);
    const [m] = await warehouse("SELECT strftime(time_created, '%Y-%m-%d %H:%M') AS c, vars->>'k' AS k FROM raw.messages WHERE id = 'SM1105'");
    assert.deepEqual({ ...m }, { c: '2026-05-08 16:10', k: '1105' });
  },
});
