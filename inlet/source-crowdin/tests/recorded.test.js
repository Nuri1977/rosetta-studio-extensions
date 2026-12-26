'use strict';
// End to end against recorded Crowdin answers (tests/recorded/crowdinApi.js,
// sample data written by hand in the shape of Crowdin's API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way),
// then a new task and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createCrowdinApi, ORIGIN } = require('./recorded/crowdinApi');
const connector = require('../main');

const api = createCrowdinApi();

runRecordedApiSuite({
  name: 'Crowdin',
  type: 'source-crowdin',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { access_token: ` ${api.token} `, organization: '' },
  badConfig: { access_token: 'wrong' },
  badMessage: /Crowdin refused the token \(Unauthorized\)/,
  streams: ['projects', 'files', 'strings', 'tasks', 'language_progress'],
  first: { projects: 2, files: 3, strings: 231, tasks: 2, language_progress: 3 },
  // No changed-since filter, so every stream is read whole again.
  second: { projects: 2, files: 3, strings: 231, tasks: 3, language_progress: 3 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v2/projects/11/strings' && r.query.get('offset') === '200'));
    const [s] = await warehouse("SELECT has_plurals AS p, project_id AS pr, identifier AS i FROM raw.strings WHERE id = 7");
    assert.deepEqual({ ...s, pr: Number(s.pr) }, { p: true, pr: 11, i: 'key.7' });
    const [t] = await warehouse('SELECT progress_percent AS pc FROM raw.tasks WHERE id = 1');
    assert.equal(Number(t.pc), 100);
    assert.equal(await n("SELECT count(*) AS n FROM raw.language_progress WHERE project_id = 11 AND words_translated > 0"), 2);
  },
});
