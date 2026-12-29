'use strict';
// End to end against recorded Comeet answers (tests/recorded/comeetApi.js,
// sample data written by hand in the shape of Comeet's API reference, not
// captured from a real company): check, discover, a first sync into a DuckDB
// warehouse (with one rate limit answer on the way), then a new and an edited
// position and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createComeetApi, ORIGIN } = require('./recorded/comeetApi');
const connector = require('../main');

const api = createComeetApi();

runRecordedApiSuite({
  name: 'Comeet',
  type: 'source-comeet',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { company_uid: ` ${api.uid} `, token: ` ${api.key} ` },
  badConfig: { company_uid: api.uid, token: 'wrong' },
  badMessage: /Comeet refused the company UID or token \(Invalid token\)/,
  streams: ['positions'],
  first: { positions: 9 },
  second: { positions: 10 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.query.get('details') === 'true'), 'asks for the description sections');
    const [p] = await warehouse("SELECT location_city AS c, workplace_type AS w, json_extract_string(details, '$[1].name') AS d FROM raw.positions WHERE uid = 'A1.001'");
    assert.deepEqual({ ...p }, { c: 'Skopje', w: 'Hybrid', d: 'Requirements' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.positions WHERE name = 'Engineer 1, renamed'"), 1);
    assert.equal(await n("SELECT count(*) AS n FROM raw.positions WHERE department = 'R&D'"), 5);
  },
});
