'use strict';
// End to end against recorded Mealie answers (tests/recorded/mealieApi.js,
// sample data written by hand in the shape of Mealie's API documentation, not
// captured from a real server): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a
// recipe made again, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createMealieApi, ORIGIN } = require('./recorded/mealieApi');
const connector = require('../main');

const api = createMealieApi();
const all = { recipes: 130, timeline_events: 30, categories: 3, tags: 2, tools: 2, foods: 8, units: 1 };

runRecordedApiSuite({
  name: 'Mealie',
  type: 'source-mealie',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.token} `, server_url: `${ORIGIN}/api/` },
  badConfig: { api_token: 'wrong', server_url: ORIGIN },
  badMessage: /Mealie refused the API token \(Could not validate credentials\)/,
  streams: Object.keys(all),
  first: all,
  // Every stream is read whole again.
  second: { ...all, timeline_events: 31 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/recipes' && r.query.get('page') === '2'));
    const [r] = await warehouse("SELECT rating, last_made IS NOT NULL AS made, json_extract_string(categories, '$[0].name') AS cat FROM raw.recipes WHERE slug = 'recipe-1'");
    assert.deepEqual({ ...r }, { rating: 5, made: true, cat: 'Dinner' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.foods WHERE label_name = 'Produce'"), 1);
    assert.equal(await n('SELECT count(*) AS n FROM raw.tools WHERE on_hand'), 1);
  },
});
