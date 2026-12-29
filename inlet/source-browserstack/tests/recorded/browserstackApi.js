'use strict';
// Recorded BrowserStack Automate API for the tests, written by hand in the
// shape of BrowserStack's REST API documentation
// (browserstack.com/docs/automate/api-reference); NOT captured from a real
// account. Every name in it is made up.
//
// Basic auth (username, access key) on api.browserstack.com/automate. Builds
// and sessions take limit (at most 100) and offset and answer a bare list of
// { automation_build } or { automation_session }. Errors are { message };
// one 429 on the way.

const ORIGIN = 'https://api.browserstack.com';
const USER = 'kim_recorded';
const KEY = 'bs_recorded_key';
const T0 = Date.UTC(2026, 0, 1);
const H = 3600000;

const createBrowserStackApi = () => {
  let calls = 0;
  const builds = [];
  for (let k = 0; k < 120; k += 1) builds.push({ automation_build: { name: `CI ${k}`, hashed_id: `b${k}`, duration: 300, status: k % 6 ? 'done' : 'failed', build_tag: null, public_url: null } });
  const sessions = (b) => (b === 'b0' || b === 'b1' ? [0, 1, 2].map((k) => ({ automation_session: { name: `login test ${k}`, hashed_id: `${b}s${k}`, status: k === 2 ? 'failed' : 'passed', reason: k === 2 ? 'Assertion failed' : 'CLIENT_STOPPED_SESSION', duration: 40, os: 'Windows', os_version: '11', browser: 'chrome', browser_version: '131.0', device: null, build_name: `CI ${b.slice(1)}`, project_name: 'Web app', created_at: new Date(T0 + k * H).toISOString(), public_url: null } })) : []);
  const auth = `Basic ${Buffer.from(`${USER}:${KEY}`).toString('base64')}`;
  const page = (rows, q) => {
    const limit = Math.min(Number(q.get('limit') || 10), 100);
    const offset = Number(q.get('offset') || 0);
    return { json: rows.slice(offset, offset + limit) };
  };
  const handler = (req) => {
    if (req.headers.authorization !== auth) return { status: 401, json: { message: 'Invalid credentials' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Rate limit exceeded' } };
    if (req.path === '/automate/plan.json') return { json: { automate_plan: 'Automate Pro', parallel_sessions_running: 0, parallel_sessions_max_allowed: 5 } };
    if (req.path === '/automate/projects.json') return { json: [{ id: 1, name: 'Web app', group_id: 9, sub_group_id: null, user_id: 3, created_at: new Date(T0).toISOString(), updated_at: new Date(T0).toISOString() }] };
    if (req.path === '/automate/builds.json') return page(builds, req.query);
    const m = req.path.match(/^\/automate\/builds\/(\w+)\/sessions\.json$/);
    if (m) return page(sessions(m[1]), req.query);
    return { status: 404, json: { message: 'Not found' } };
  };
  const advance = () => { builds.unshift({ automation_build: { name: 'CI new', hashed_id: 'bnew', duration: 10, status: 'running', build_tag: 'nightly', public_url: null } }); };
  return { user: USER, key: KEY, handler, advance };
};

module.exports = { createBrowserStackApi, ORIGIN };
