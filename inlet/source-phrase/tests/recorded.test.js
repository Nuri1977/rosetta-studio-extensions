'use strict';
// End to end against recorded Phrase Strings answers (tests/recorded/
// phraseApi.js, sample data written by hand in the shape of Phrase's API
// documentation, not captured from a real account): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on
// the way), then a new job and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createPhraseApi, ORIGIN } = require('./recorded/phraseApi');
const connector = require('../main');

const api = createPhraseApi();

runRecordedApiSuite({
  name: 'Phrase',
  type: 'source-phrase',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { access_token: ` ${api.token} `, region: 'eu' },
  badConfig: { access_token: 'wrong' },
  badMessage: /Phrase refused the access token \(Unauthorized\)/,
  streams: ['projects', 'locales', 'keys', 'translations', 'jobs'],
  first: { projects: 2, locales: 3, keys: 121, translations: 6, jobs: 1 },
  // No changed-since filter, so every stream is read whole again.
  second: { projects: 2, locales: 3, keys: 121, translations: 6, jobs: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v2/projects/pA/keys' && r.query.get('page') === '2'));
    const [t] = await warehouse("SELECT key_name AS k, locale_code AS l, unverified AS u FROM raw.translations WHERE id = 't1de'");
    assert.deepEqual(t, { k: 'home.title.1', l: 'de', u: true });
    assert.equal(await n("SELECT count(*) AS n FROM raw.locales WHERE source_locale_id = 'en1'"), 1);
  },
});
