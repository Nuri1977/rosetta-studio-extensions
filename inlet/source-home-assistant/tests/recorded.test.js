'use strict';
// End to end against recorded Home Assistant answers
// (tests/recorded/homeAssistantApi.js, sample data written by hand in the
// shape of the Home Assistant REST API docs, not captured from a real
// instance): check, discover, a first sync of every stream into a DuckDB
// warehouse (with one rate limit answer on the way), then a light switched
// off, and an incremental sync of the logbook.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createHomeAssistantApi, ORIGIN } = require('./recorded/homeAssistantApi');
const connector = require('../main');

const api = createHomeAssistantApi();

runRecordedApiSuite({
  name: 'Home Assistant',
  type: 'source-home-assistant',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { base_url: ` ${ORIGIN}/api/ `, access_token: ` ${api.token} ` },
  badConfig: { base_url: ORIGIN, access_token: 'wrong' },
  badMessage: /Home Assistant refused the access token \(Unauthorized\)/,
  streams: ['states', 'logbook', 'services', 'event_types', 'config'],
  first: { states: 3, logbook: 7, services: 2, event_types: 2, config: 1 },
  // The logbook from its cursor (the newest entry already read, and the new
  // one); the rest is read whole again.
  second: { states: 3, logbook: 2, services: 2, event_types: 2, config: 1 },
  after: async ({ n, warehouse }) => {
    assert.equal(await n('SELECT count(*) AS n FROM raw.logbook'), 8);
    assert.equal(await n("SELECT count(*) AS n FROM raw.logbook WHERE entity_id = '' AND domain = 'homeassistant'"), 1);
    assert.equal(await n("SELECT count(*) AS n FROM raw.logbook WHERE context_service = 'turn_on' AND context_user_id = 'u-ana'"), 3);
    const [s] = await warehouse("SELECT domain, unit_of_measurement AS u, device_class AS c, state FROM raw.states WHERE entity_id = 'sensor.living_room_temperature'");
    assert.deepEqual({ ...s }, { domain: 'sensor', u: '°C', c: 'temperature', state: '21.4' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.states WHERE entity_id = 'light.kitchen' AND state = 'off'"), 1);
    const [v] = await warehouse("SELECT json_array_length(service_names)::INTEGER AS k FROM raw.services WHERE domain = 'light'");
    assert.equal(v.k, 3);
    const [c] = await warehouse('SELECT version, time_zone AS tz FROM raw.config');
    assert.deepEqual({ ...c }, { version: '2026.12.3', tz: 'Europe/Skopje' });
  },
});
