'use strict';
// Recorded MantisBT REST API (2.x) for the tests, written by hand in the
// shape of MantisBT's REST API reference (documenter.getpostman.com, linked
// from mantisbt.org); NOT captured from a real server. Every name in it is
// made up.
//
// Token in the Authorization header on <mantis>/api/rest. Issues answer
// { issues: [...] } and take page_size and page (an empty list past the end);
// projects answer { projects: [...] }. Errors are { message, code,
// localized }; one 429 on the way.

const ORIGIN = 'https://bugs.example.com';
const TOKEN = 'mantistoken1';
const DAY = 86400000;
const iso = (t) => new Date(t).toISOString().replace('.000Z', '+00:00');
const named = (id, name) => ({ id, name, label: name });

const createMantisbtApi = () => {
  let calls = 0;
  const T0 = Date.now() - 20 * DAY;
  const projects = [{ id: 1, name: 'Web', description: 'The website', enabled: true, status: named(10, 'development'), view_state: named(10, 'public'), access_level: named(90, 'administrator'), categories: [{ id: 1, name: 'General' }], versions: [{ id: 2, name: '1.0' }], custom_fields: [] }];
  const issues = [];
  const addIssue = (t) => { const id = issues.length + 1; issues.push({ id, summary: `Bug ${id}`, description: 'Steps to reproduce', project: { id: 1, name: 'Web' }, category: { id: 1, name: 'General' }, reporter: { id: 2, name: 'pat', real_name: 'Pat Doe' }, handler: id % 2 ? { id: 3, name: 'sam' } : undefined, status: named(10, 'new'), resolution: named(10, 'open'), priority: named(30, 'normal'), severity: named(50, 'minor'), reproducibility: named(70, 'have not tried'), view_state: named(10, 'public'), version: id === 1 ? { id: 2, name: '1.0' } : undefined, sticky: false, tags: [], custom_fields: [], notes: id <= 3 ? [{ id: 100 + id, reporter: { id: 2, name: 'pat' }, text: 'Seen again', view_state: named(10, 'public'), type: 'note', created_at: iso(t), updated_at: iso(t) }] : undefined, created_at: iso(t), updated_at: iso(t) }); };
  for (let k = 0; k < 150; k += 1) addIssue(T0 + k * 3600000);
  const handler = (req) => {
    if (req.headers.authorization !== TOKEN) return { status: 401, json: { message: 'API token not found', code: 1000, localized: 'Access denied' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests', code: 0, localized: '' } };
    if (req.path === '/api/rest/users/me') return { json: { id: 2, name: 'pat', real_name: 'Pat Doe', email: 'pat@example.com' } };
    if (req.path === '/api/rest/projects') return { json: { projects } };
    if (req.path === '/api/rest/issues') {
      const size = Number(req.query.get('page_size') || 50);
      const page = Number(req.query.get('page') || 1);
      return { json: { issues: issues.slice((page - 1) * size, page * size) } };
    }
    return { status: 404, json: { message: 'Not found', code: 0, localized: 'Not found' } };
  };
  return { token: TOKEN, handler, advance: () => addIssue(Date.now() - 1000) };
};

module.exports = { createMantisbtApi, ORIGIN };
