'use strict';
// End to end against recorded Zeplin answers (tests/recorded/zeplinApi.js,
// sample data written by hand in the shape of Zeplin's API documentation, not
// captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new screen and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createZeplinApi, ORIGIN } = require('./recorded/zeplinApi');
const connector = require('../main');

const api = createZeplinApi();

runRecordedApiSuite({
  name: 'Zeplin',
  type: 'source-zeplin',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { access_token: ` ${api.token} ` },
  badConfig: { access_token: 'wrong' },
  badMessage: /Zeplin refused the token \(Unauthorized\)/,
  streams: ['projects', 'screens', 'components', 'colors', 'project_members', 'styleguides'],
  first: { projects: 2, screens: 121, components: 1, colors: 2, project_members: 3, styleguides: 1 },
  // No changed-since filter, so every stream is read whole again.
  second: { projects: 2, screens: 122, components: 1, colors: 2, project_members: 3, styleguides: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/projects/p1/screens' && r.query.get('offset') === '100'));
    const [s] = await warehouse("SELECT project_id AS p, image_width AS w, section_id AS sec FROM raw.screens WHERE id = 'p1-sc4'");
    assert.deepEqual({ ...s, w: Number(s.w) }, { p: 'p1', w: 1440, sec: null });
    assert.equal(await n("SELECT count(*) AS n FROM raw.project_members WHERE role = 'owner'"), 2);
    assert.equal(await n('SELECT count(*) AS n FROM raw.projects WHERE organization_id IS NULL'), 1);
  },
});
