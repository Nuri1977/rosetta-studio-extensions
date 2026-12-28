'use strict';
// End to end against recorded Infobip answers (tests/recorded/infobipApi.js,
// sample data written by hand in the shape of the Infobip API documentation,
// not captured from a real account; log times sit inside the last 48 hours):
// check, discover, a first sync of every stream into a DuckDB warehouse (with
// one rate limit answer on the way), then ten new SMS and a second sync that
// reads two hours again before the newest log.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createInfobipApi, ORIGIN } = require('./recorded/infobipApi');
const connector = require('../main');

const api = createInfobipApi();

runRecordedApiSuite({
  name: 'Infobip',
  type: 'source-infobip',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { base_url: 'https://ABC12.api.infobip.com/', api_key: ` ${api.key} `, lookback_hours: 2 },
  badConfig: { base_url: 'abc12.api.infobip.com', api_key: 'wrong' },
  badMessage: /Infobip refused the API key \(Invalid login details\)/,
  streams: ['balance', 'numbers', 'sms_logs', 'email_logs'],
  first: { balance: 1, numbers: 3, sms_logs: 600, email_logs: 30 },
  second: { balance: 1, numbers: 3, sms_logs: 71, email_logs: 30 },
  after: async ({ n }) => {
    assert.equal(await n('SELECT count(*) AS n FROM raw.sms_logs'), 610);
    assert.equal(await n("SELECT count(*) AS n FROM raw.sms_logs WHERE status_group = 'DELIVERED' AND currency = 'EUR'"), 610);
    assert.equal(await n('SELECT count(*) AS n FROM raw.email_logs WHERE price_per_message = 0.0005'), 30);
  },
});
