'use strict';
// End to end against recorded Ticket Tailor answers
// (tests/recorded/ticketTailorApi.js, sample data written by hand in the shape
// of Ticket Tailor's API reference, not captured from a real box office):
// check, discover, a first sync of every stream into a DuckDB warehouse (with
// one rate limit answer on the way), then a new order and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createTicketTailorApi, ORIGIN } = require('./recorded/ticketTailorApi');
const connector = require('../main');

const api = createTicketTailorApi();

runRecordedApiSuite({
  name: 'Ticket Tailor',
  type: 'source-ticket-tailor',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ' sk_recorded_key ' },
  badConfig: { api_key: 'sk_wrong' },
  badMessage: /Ticket Tailor refused the API key \(Invalid API key\)/,
  streams: ['event_series', 'events', 'orders', 'issued_tickets'],
  first: { event_series: 1, events: 6, orders: 230, issued_tickets: 120 },
  // No changed-since filter, so every stream is read whole again.
  second: { event_series: 1, events: 6, orders: 231, issued_tickets: 120 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/orders' && r.query.get('starting_after') === 'or_04801'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.orders'), 231);
    const [o] = await warehouse("SELECT status AS s, currency AS c, refund_amount::INTEGER AS r, buyer_email AS e, event_id AS ev, created_at IS NOT NULL AS t FROM raw.orders WHERE id = 'or_04980'");
    assert.deepEqual({ ...o }, { s: 'cancelled', c: 'gbp', r: 2150, e: 'fan20@example.co.uk', ev: 'ev_2', t: true });
    assert.equal(await n("SELECT count(*) AS n FROM raw.issued_tickets WHERE checked_in = 'true'"), 40);
    assert.equal(await n('SELECT count(*) AS n FROM raw.events WHERE start_at < end_at'), 6);
  },
});
