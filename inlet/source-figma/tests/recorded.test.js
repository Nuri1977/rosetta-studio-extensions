'use strict';
// End to end against recorded Figma answers (tests/recorded/figmaApi.js,
// sample data written by hand in the shape of Figma's API documentation, not
// captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way),
// then a new comment and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createFigmaApi, ORIGIN } = require('./recorded/figmaApi');
const connector = require('../main');

const api = createFigmaApi();

runRecordedApiSuite({
  name: 'Figma',
  type: 'source-figma',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { access_token: ` ${api.token} `, team_ids: '101, 202' },
  badConfig: { access_token: 'wrong', team_ids: '101' },
  badMessage: /Figma refused the token \(Invalid token\)/,
  streams: ['projects', 'files', 'file_versions', 'comments', 'components'],
  first: { projects: 3, files: 3, file_versions: 46, comments: 3, components: 45 },
  // No changed-since filter, so every stream is read whole again.
  second: { projects: 3, files: 3, file_versions: 46, comments: 4, components: 45 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/files/F1/versions' && r.query.get('before') === 'F1-v16'));
    assert.ok(requests.some((r) => r.path === '/v1/teams/101/components' && r.query.get('after') === '30'));
    const [f] = await warehouse("SELECT project_id AS p, name FROM raw.files WHERE key = 'F3'");
    assert.deepEqual(f, { p: '502', name: 'File F3' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.projects WHERE team_id = '101'"), 2);
    assert.equal(await n("SELECT count(*) AS n FROM raw.comments WHERE resolved_at IS NOT NULL"), 1);
  },
});
