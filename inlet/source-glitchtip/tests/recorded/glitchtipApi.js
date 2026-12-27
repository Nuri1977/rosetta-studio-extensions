'use strict';
// Recorded GlitchTip API for the tests, written by hand in the shape of
// GlitchTip's API documentation (app.glitchtip.com/api/docs), which follows
// the Sentry API's shape; NOT captured from a real organization. Every name
// and ID in it is made up.
//
// Bearer token. Lists are arrays, paged by cursor through the Link header,
// whose next link says results="true" or "false".

const ORIGIN = 'https://glitchtip.example.com';
const TOKEN = 'glitchtip_recorded';

const createGlitchtipApi = () => {
  let calls = 0;
  const projects = [{ id: '1', slug: 'web', name: 'Web', platform: 'javascript', isMember: true, teams: [{ id: '1', slug: 'frontend' }], firstEvent: '2026-09-01T10:00:00Z', dateCreated: '2026-08-01T10:00:00Z' }];
  const issue = (k) => ({ id: String(k), shortId: `WEB-${k}`, title: `TypeError ${k}`, culprit: 'app.js in render', type: 'error', level: 'error', status: k === 2 ? 'resolved' : 'unresolved', platform: 'javascript', project: { id: '1', name: 'Web', slug: 'web' }, count: String(k * 3), userCount: k, firstSeen: '2026-09-02T10:00:00Z', lastSeen: '2026-10-01T08:00:00Z', permalink: `${ORIGIN}/acme/issues/${k}`, metadata: { type: 'TypeError', value: 'x is undefined' } });
  const issues = Array.from({ length: 101 }, (_, k) => issue(k + 1));
  const teams = [{ id: '1', slug: 'frontend', memberCount: 2, isMember: true, projects: [{ slug: 'web' }], dateCreated: '2026-08-01T10:00:00Z' }];
  const members = [{ id: '1', email: 'owner@example.com', role: 'owner', roleName: 'Owner', pending: false, isOwner: true, user: { id: '9', name: 'Owner' }, dateCreated: '2026-08-01T10:00:00Z' }];
  const releases = [{ version: '1.0.0', shortVersion: '1.0.0', url: null, ref: null, projects: [{ slug: 'web' }], dateCreated: '2026-09-15T10:00:00Z', dateReleased: null }];
  const monitors = [{ id: '3', name: 'Home page', monitorType: 'Ping', url: 'https://www.example.com', expectedStatus: 200, expectedBody: '', interval: 60, timeout: 20, isUp: false, lastChange: '2026-10-01T07:00:00Z', project: 1, environment: null, created: '2026-09-01T10:00:00Z' }];
  const page = (list, req) => {
    const size = Number(req.query.get('limit') || 50); const from = Number(req.query.get('cursor') || 0);
    const more = from + size < list.length;
    const link = `<${ORIGIN}${req.path}?cursor=${Math.max(from - size, 0)}>; rel="previous"; results="${from > 0}", <${ORIGIN}${req.path}?limit=${size}&query=&cursor=${from + size}>; rel="next"; results="${more}"`;
    return { json: list.slice(from, from + size), headers: { link } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { detail: 'Invalid token.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { detail: 'Request was throttled.' } };
    const p = '/api/0/organizations/acme';
    if (req.path === `${p}/`) return { json: { id: '1', slug: 'acme', name: 'Acme' } };
    if (req.path === `${p}/projects/`) return page(projects, req);
    if (req.path === `${p}/issues/`) return page(issues, req);
    if (req.path === `${p}/teams/`) return page(teams, req);
    if (req.path === `${p}/members/`) return page(members, req);
    if (req.path === `${p}/releases/`) return page(releases, req);
    if (req.path === `${p}/monitors/`) return page(monitors, req);
    return { status: 404, json: { detail: 'Not found.' } };
  };
  const advance = () => { issues.push(issue(102)); releases.push({ ...releases[0], version: '1.1.0', shortVersion: '1.1.0' }); };
  return { handler, key: TOKEN, advance };
};

module.exports = { createGlitchtipApi, ORIGIN };
