'use strict';
// End to end against recorded Luma answers (tests/recorded/lumaApi.js, sample
// data written by hand in the shape of Luma's API reference, not captured
// from a real calendar): check, discover, a first sync of every stream into a
// DuckDB warehouse (with one rate limit answer on the way), then a new guest
// and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createLumaApi, ORIGIN } = require('./recorded/lumaApi');
const connector = require('../main');

const api = createLumaApi();

runRecordedApiSuite({
  name: 'Luma',
  type: 'source-luma',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /Luma refused the API key \(Invalid API key\)/,
  streams: ['events', 'guests', 'people', 'person_tags'],
  first: { events: 3, guests: 130, people: 60, person_tags: 1 },
  // No changed-since filter, so every stream is read whole again.
  second: { events: 3, guests: 131, people: 60, person_tags: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/event/get-guests' && r.query.get('pagination_cursor') === 'c100'));
    const [g] = await warehouse("SELECT event_id AS e, approval_status AS s, amount_cents::INTEGER AS a, checked_in_at IS NULL AS u FROM raw.guests WHERE id = 'gst-0-6'");
    assert.deepEqual(g, { e: 'evt-0', s: 'pending_approval', a: 0, u: false });
    assert.equal(await n("SELECT count(*) AS n FROM raw.events WHERE json_extract_string(geo_address, '$.city') = 'Skopje'"), 2);
  },
});
