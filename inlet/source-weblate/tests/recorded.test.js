'use strict';
// End to end against recorded Weblate answers (tests/recorded/weblateApi.js,
// sample data written by hand in the shape of Weblate's API documentation, not
// captured from a real server): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// change and updated statistics, and an incremental sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createWeblateApi, ORIGIN } = require('./recorded/weblateApi');
const connector = require('../main');

const api = createWeblateApi();

runRecordedApiSuite({
  name: 'Weblate',
  type: 'source-weblate',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.token} `, server_url: `${ORIGIN}/api/` },
  badConfig: { api_token: 'wrong', server_url: ORIGIN },
  badMessage: /Weblate refused the API token \(Invalid token\.\)/,
  streams: ['projects', 'components', 'translations', 'changes'],
  first: { projects: 1, components: 2, translations: 56, changes: 80 },
  // Changes from the saved cursor (the last one again); the rest whole.
  second: { projects: 1, components: 2, translations: 56, changes: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/translations/' && r.query.get('page') === '2'));
    assert.ok(requests.some((r) => r.path === '/api/changes/' && r.query.get('timestamp_after')));
    const [t] = await warehouse("SELECT translated, translated_percent AS p FROM raw.translations WHERE component_slug = 'app' AND language_code = 'cs'");
    assert.deepEqual({ ...t, translated: Number(t.translated) }, { translated: 40, p: 100 });
    assert.equal(await n("SELECT count(*) AS n FROM raw.components WHERE project_slug = 'hello' AND source_language = 'en'"), 2);
    assert.equal(await n('SELECT count(*) AS n FROM raw.changes'), 81);
  },
});
