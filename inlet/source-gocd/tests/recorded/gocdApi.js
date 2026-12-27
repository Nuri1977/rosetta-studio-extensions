'use strict';
// Recorded GoCD API for the tests, written by hand in the shape of GoCD's API
// reference (api.gocd.org); NOT captured from a real server. Every agent,
// pipeline and user in it is made up.
//
// Bearer token on /go/api/…, and each endpoint answers only its own version
// in the Accept header (application/vnd.go.cd.vN+json). Pipeline history is
// newest first, paged by a next link with after and page_size.

const ORIGIN = 'https://gocd.example.com';
const KEY = 'gocd_recorded_token';
const VERSION = { '/go/api/current_user': 1, '/go/api/agents': 7, '/go/api/admin/pipeline_groups': 1, '/go/api/admin/environments': 3, '/go/api/users': 2 };

const createGocdApi = () => {
  let calls = 0;
  const run = (name, k) => ({ name, counter: k, label: `${k}`, natural_order: k, can_run: true, preparing_to_schedule: false, comment: null, scheduled_date: 1795000000000 + k * 60000, build_cause: { trigger_message: k === 1 ? 'Forced by ana' : 'modified by ben', trigger_forced: k === 1, approver: k === 1 ? 'ana' : '', material_revisions: [] }, stages: [{ name: 'test', counter: '1', result: k % 9 ? 'Passed' : 'Failed', jobs: [{ name: 'unit' }] }] });
  const history = { build: Array.from({ length: 230 }, (_, i) => run('build', i + 1)), deploy: Array.from({ length: 4 }, (_, i) => run('deploy', i + 1)) };
  const agents = [{ uuid: 'a-1', hostname: 'agent-1', ip_address: '10.0.0.11', sandbox: '/var/lib/go-agent', operating_system: 'Linux', agent_config_state: 'Enabled', agent_state: 'Idle', agent_version: '25.1.0', build_state: 'Idle', resources: ['linux', 'docker'], environments: [{ name: 'prod', origin: { type: 'gocd' } }] }, { uuid: 'a-2', hostname: 'agent-2', ip_address: '10.0.0.12', sandbox: '/var/lib/go-agent', operating_system: 'Linux', agent_config_state: 'Disabled', agent_state: 'LostContact', agent_version: '25.1.0', build_state: 'Unknown', resources: [], environments: [] }];
  const groups = [{ name: 'core', pipelines: [{ name: 'build' }, { name: 'deploy' }] }];
  const environments = [{ name: 'prod', pipelines: [{ name: 'deploy' }], environment_variables: [{ name: 'REGION', secure: false, value: 'eu' }] }];
  const users = [{ login_name: 'ana', display_name: 'Ana Lee', enabled: true, email: 'ana@example.com', email_me: false, checkin_aliases: ['ana@example.com'] }, { login_name: 'ben', display_name: 'ben', enabled: false, email: null, email_me: false, checkin_aliases: [] }];
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { message: 'You are not authenticated!' } };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, json: { message: 'Server busy' } };
    const h = req.path.match(/^\/go\/api\/pipelines\/([^/]+)\/history$/);
    const want = h ? 1 : VERSION[req.path];
    if (!want) return { status: 404, json: { message: 'Either the resource you requested was not found, or you are not authorized to perform this action.' } };
    if (req.headers.accept !== `application/vnd.go.cd.v${want}+json`) return { status: 404, json: { message: 'The url you are trying to reach appears to be incorrect.' } };
    if (h) {
      const rows = (history[decodeURIComponent(h[1])] || []).slice().sort((a, b) => b.counter - a.counter);
      const after = Number(req.query.get('after') || 0);
      const size = Number(req.query.get('page_size') || 10);
      const start = after ? rows.findIndex((r) => r.counter < after) : 0;
      const page = start < 0 ? [] : rows.slice(start, start + size);
      const last = page[page.length - 1];
      const more = last && rows[rows.length - 1].counter < last.counter;
      return { json: { _links: more ? { next: { href: `${ORIGIN}${req.path}?after=${last.counter}&page_size=${size}` } } : {}, pipelines: page } };
    }
    switch (req.path) {
      case '/go/api/current_user': return { json: { login_name: 'ana', display_name: 'Ana Lee', enabled: true } };
      case '/go/api/agents': return { json: { _embedded: { agents } } };
      case '/go/api/admin/pipeline_groups': return { json: { _embedded: { groups } } };
      case '/go/api/admin/environments': return { json: { _embedded: { environments } } };
      default: return { json: { _embedded: { users } } };
    }
  };
  const advance = () => { history.build.push(run('build', 231)); agents[1].agent_state = 'Idle'; };
  return { handler, key: KEY, advance };
};

module.exports = { createGocdApi, ORIGIN };
