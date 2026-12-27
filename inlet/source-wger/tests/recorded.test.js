'use strict';
// End to end against recorded wger answers (tests/recorded/wgerApi.js, sample
// data written by hand in the shape of wger's API documentation, not captured
// from a real account): check, discover, a first sync of every stream into a
// DuckDB warehouse (with one rate limit answer on the way), then a new weight
// entry and measurement, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createWgerApi, ORIGIN } = require('./recorded/wgerApi');
const connector = require('../main');

const api = createWgerApi();

runRecordedApiSuite({
  name: 'wger',
  type: 'source-wger',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/`, api_key: ` ${api.key} ` },
  badConfig: { url: ORIGIN, api_key: 'wrong' },
  badMessage: /wger refused the API key \(Invalid token\.\)/,
  streams: ['weight_entries', 'workout_sessions', 'workout_logs', 'nutrition_plans', 'nutrition_diary', 'measurement_categories', 'measurements'],
  first: { weight_entries: 101, workout_sessions: 1, workout_logs: 1, nutrition_plans: 1, nutrition_diary: 1, measurement_categories: 1, measurements: 1 },
  second: { weight_entries: 102, workout_sessions: 1, workout_logs: 1, nutrition_plans: 1, nutrition_diary: 1, measurement_categories: 1, measurements: 2 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v2/weightentry/' && r.query.get('offset') === '100'));
    const [w] = await warehouse('SELECT weight FROM raw.weight_entries WHERE id = 20');
    assert.deepEqual(w, { weight: 79 });
    const [l] = await warehouse('SELECT exercise::INTEGER AS e, repetitions, weight, rir FROM raw.workout_logs');
    assert.deepEqual(l, { e: 73, repetitions: 8, weight: 60, rir: '2' });
    const [m] = await warehouse('SELECT value FROM raw.measurements WHERE id = 1');
    assert.deepEqual(m, { value: 84.5 });
  },
});
