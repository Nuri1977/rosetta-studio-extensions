'use strict';
// End to end against recorded Smartwaiver answers (tests/recorded/smartwaiverApi.js,
// sample data written by hand in the shape of the Smartwaiver API v4
// documentation, not captured from a real account): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on the
// way), then a new waiver and a second sync from the saved cursor.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSmartwaiverApi, ORIGIN } = require('./recorded/smartwaiverApi');
const connector = require('../main');

const api = createSmartwaiverApi();

runRecordedApiSuite({
  name: 'Smartwaiver',
  type: 'source-smartwaiver',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /Smartwaiver refused the API key \(Unauthorized\)/,
  streams: ['waivers', 'templates'],
  first: { waivers: 215, templates: 1 },
  // Waivers from the saved cursor on (the last one again, and the new one).
  second: { waivers: 2, templates: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v4/waivers' && r.query.get('offset') === '200'));
    assert.ok(requests.some((r) => r.path === '/v4/waivers' && r.query.get('fromDts') === '2026-01-22T14:00:00.000Z'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.waivers'), 216);
    const [r] = await warehouse("SELECT first_name AS f, strftime(created_on::TIMESTAMPTZ AT TIME ZONE 'UTC', '%Y-%m-%d %H:%M') AS c FROM raw.waivers WHERE is_minor");
    assert.deepEqual({ ...r }, { f: 'Kyle7', c: '2026-01-01 17:00' });
  },
});
