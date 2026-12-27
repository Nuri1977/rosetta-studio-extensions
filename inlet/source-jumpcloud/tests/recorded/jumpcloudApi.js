'use strict';
// Recorded JumpCloud API for the tests, written by hand in the shape of
// JumpCloud's API reference (docs.jumpcloud.com/api); NOT captured from a real
// organization. Every name and address in it is made up.
//
// x-api-key header. v1 lists are { totalCount, results }, v2 lists are bare
// arrays; both page with limit (100 at most) and skip. Errors are
// { message }; one 429.

const ORIGIN = 'https://console.jumpcloud.com';
const KEY = 'jc_recorded';
const HOUR = 3600 * 1000;

const createJumpcloudApi = () => {
  let calls = 0;
  const T0 = Date.now() - 30 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString();
  const user = (k) => ({ _id: `u${k}`, username: `user${k}`, email: `user${k}@example.com`, firstname: 'Ana', lastname: `Test${k}`, displayname: `Ana Test${k}`, activated: true, suspended: k % 10 === 0, state: k % 10 === 0 ? 'SUSPENDED' : 'ACTIVATED', account_locked: false, mfa: { configured: k % 2 === 0, exclusion: false }, totp_enabled: k % 2 === 0, department: 'Ops', jobTitle: 'Engineer', employeeType: 'Full time', company: 'Example', location: 'Skopje', password_expiration_date: iso(T0 + 90 * 24 * HOUR), created: iso(T0 + k * HOUR), attributes: [{ name: 'team', value: 'blue' }], ssh_keys: [{ public_key: 'not-read' }] });
  const users = Array.from({ length: 120 }, (_, k) => user(k + 1));
  const systems = [1, 2, 3].map((k) => ({ _id: `s${k}`, displayName: `laptop-${k}`, hostname: `laptop-${k}.local`, os: k === 3 ? 'Windows' : 'Mac OS X', version: '14.5', arch: 'arm64', serialNumber: `SN${k}`, agentVersion: '1.150.0', active: k !== 2, allowMultiFactorAuthentication: true, fde: { active: true, keyPresent: true }, lastContact: iso(T0 + k * HOUR), created: iso(T0) }));
  const ugroups = [{ id: 'g1', name: 'Engineering', type: 'user_group', description: 'Engineers', email: 'eng@example.com' }, { id: 'g2', name: 'Everyone', type: 'user_group' }];
  const sgroups = [{ id: 'sg1', name: 'Macs', type: 'system_group', description: 'All Macs' }];
  const apps = [{ _id: 'a1', name: 'slack', displayName: 'Slack', displayLabel: 'Slack', ssoUrl: 'https://sso.jumpcloud.com/saml2/slack', sso: { type: 'saml' }, active: true, created: iso(T0) }, { _id: 'a2', name: 'github', displayName: 'GitHub', displayLabel: 'GitHub', sso: { type: 'saml' }, active: false, created: iso(T0) }];
  const page = (all, req, bare) => {
    const skip = Number(req.query.get('skip') || 0);
    const limit = Math.min(Number(req.query.get('limit') || 10), 100);
    const results = all.slice(skip, skip + limit);
    return { json: bare ? results : { totalCount: all.length, results } };
  };
  const handler = (req) => {
    if (req.headers['x-api-key'] !== KEY) return { status: 401, json: { message: 'Unauthorized' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too Many Requests' } };
    if (req.path === '/api/systemusers') return page(users, req);
    if (req.path === '/api/systems') return page(systems, req);
    if (req.path === '/api/applications') return page(apps, req);
    if (req.path === '/api/v2/usergroups') return page(ugroups, req, true);
    if (req.path === '/api/v2/systemgroups') return page(sgroups, req, true);
    return { status: 404, json: { message: 'Not Found' } };
  };
  const advance = () => { users[0] = { ...users[0], suspended: true, state: 'SUSPENDED' }; users.push(user(121)); };
  return { handler, key: KEY, advance };
};

module.exports = { createJumpcloudApi, ORIGIN };
