'use strict';
// End to end against recorded Grafana OnCall answers
// (tests/recorded/oncallApi.js, sample data written by hand in the shape of
// the OnCall HTTP API documentation, not captured from a real stack): check,
// discover, a first sync of every stream into a DuckDB warehouse (with one
// rate limit answer on the way), then a new alert group and a resolved one and
// a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createOnCallApi, ORIGIN } = require('./recorded/oncallApi');
const connector = require('../main');

const api = createOnCallApi();

runRecordedApiSuite({
  name: 'Grafana OnCall',
  type: 'source-grafana-oncall',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_url: `${ORIGIN}/oncall/`, token: ` ${api.token} ` },
  badConfig: { api_url: `${ORIGIN}/oncall`, token: 'wrong' },
  badMessage: /Grafana OnCall refused the token \(Invalid token\.?\)/,
  streams: ['alert_groups', 'integrations', 'escalation_chains', 'schedules', 'users', 'teams'],
  first: { alert_groups: 120, integrations: 1, escalation_chains: 1, schedules: 1, users: 3, teams: 1 },
  second: { alert_groups: 121, integrations: 1, escalation_chains: 1, schedules: 1, users: 3, teams: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/oncall/api/v1/alert_groups/' && r.query.get('page') === '3'), 'follows next links');
    const [g] = await warehouse("SELECT state, alerts_count AS c, web_link AS w FROM raw.alert_groups WHERE id = 'IAG3'");
    assert.deepEqual({ ...g }, { state: 'resolved', c: 4n, w: 'https://acme.grafana.net/a/grafana-oncall-app/alert-groups/IAG3' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.integrations WHERE escalation_chain_id = 'F5JU6KJET33FE'"), 1);
  },
});
