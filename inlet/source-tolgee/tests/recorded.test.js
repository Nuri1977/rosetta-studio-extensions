'use strict';
// End to end against recorded Tolgee answers (tests/recorded/tolgeeApi.js,
// sample data written by hand in the shape of the Tolgee REST API v2, not
// captured from a real server): check, discover, a first sync of every stream
// into a DuckDB warehouse (three pages of one project's keys, an empty tag
// list, and one 503 answer on the way), then a reviewed translation, a new key
// and a new tag, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createTolgeeApi, ORIGIN } = require('./recorded/tolgeeApi');
const connector = require('../main');

const api = createTolgeeApi();

runRecordedApiSuite({
  name: 'Tolgee',
  type: 'source-tolgee',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/v2/`, api_key: ` ${api.key} ` },
  badConfig: { url: ORIGIN, api_key: 'wrong' },
  badMessage: /Tolgee refused the token \(Invalid API key\)/,
  streams: ['projects', 'languages', 'keys', 'translations', 'tags'],
  first: { projects: 2, languages: 4, keys: 231, translations: 231, tags: 1 },
  second: { projects: 2, languages: 4, keys: 232, translations: 232, tags: 2 },
  after: async ({ warehouse, n }) => {
    const [t] = await warehouse('SELECT key_name, translations FROM raw.translations WHERE key_id = 10005');
    assert.equal(t.key_name, 'screen.5.title');
    assert.equal(JSON.parse(t.translations).de.state, 'REVIEWED');
    assert.equal(await n("SELECT count(*) AS n FROM raw.keys WHERE namespace = 'common'"), 116);
    assert.equal(await n('SELECT count(*) AS n FROM raw.languages WHERE base'), 2);
    const [p] = await warehouse('SELECT base_language, organization_name, permission_type FROM raw.projects WHERE id = 1');
    assert.deepEqual(p, { base_language: 'en', organization_name: 'Acme', permission_type: 'MANAGE' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.translations WHERE json_array_length(tags) > 0"), 23);
  },
});
