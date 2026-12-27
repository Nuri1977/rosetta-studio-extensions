'use strict';
// Recorded Tuleap REST API for the tests, written by hand in the shape of
// Tuleap's REST API documentation (docs.tuleap.org and the explorer at
// /api/explorer); NOT captured from a real server. Every record in it is
// made up.
//
// X-Auth-AccessKey header. Lists are plain arrays (Git repositories are under
// "repositories"), paged with limit and offset, with the total in the
// X-PAGINATION-SIZE header. User groups are not paged.

const ORIGIN = 'https://tuleap.example.com';
const KEY = 'tlp-k1-42.recordedkey';

const createTuleapApi = () => {
  let calls = 0;
  const projects = [{ id: 101, uri: 'projects/101', label: 'Shop', shortname: 'shop', status: 'active', access: 'private', description: 'Web shop', is_template: false, icon: '🛒', additional_informations: {} }, { id: 102, uri: 'projects/102', label: 'Docs', shortname: 'docs', status: 'active', access: 'public', description: '', is_template: false, icon: '', additional_informations: {} }];
  const trackers = { 101: [{ id: 11, uri: 'trackers/11', html_url: '/plugins/tracker/?tracker=11', project: { id: 101 }, label: 'Bugs', description: 'Bug reports', item_name: 'bug', color_name: 'fiesta-red' }], 102: [] };
  const art = (n, title, status) => ({ id: n, uri: `artifacts/${n}`, xref: `bug #${n}`, tracker: { id: 11, label: 'Bugs' }, project: { id: 101, label: 'Shop' }, submitted_by: 102, submitted_by_user: { id: 102, display_name: 'Alice (alice)' }, submitted_on: '2026-12-20T10:00:00+01:00', html_url: `/plugins/tracker/?aid=${n}`, last_modified_date: '2026-12-20T11:00:00+01:00', status, is_open: status !== 'Closed', title, assignees: [{ id: 103, display_name: 'Bob (bob)' }], values: [{ field_id: 1, type: 'string', label: 'Summary', value: title }] });
  const artifacts = { 11: [art(1, 'Cart is empty', 'New'), art(2, 'Price wrong', 'Closed'), art(3, 'Slow page', 'New')] };
  const groups = { 101: [{ id: '101_3', uri: 'user_groups/101_3', label: 'Project members', users_uri: 'user_groups/101_3/users', short_name: 'project_members', key: 'ugroup_project_members_name_key' }], 102: [] };
  const git = { 101: [{ id: 5, uri: 'git/5', name: 'shop-web', label: 'shop-web', path: 'shop/shop-web.git', path_without_project: '', description: '', html_url: '/plugins/git/shop/shop-web', server: null, additional_information: {} }], 102: [] };
  const paged = (req, list, wrap) => {
    const limit = Number(req.query.get('limit') || 10);
    const offset = Number(req.query.get('offset') || 0);
    const page = list.slice(offset, offset + limit);
    return { headers: { 'x-pagination-size': String(list.length), 'x-pagination-limit': String(limit) }, json: wrap ? { repositories: page } : page };
  };
  const handler = (req) => {
    if (req.headers['x-auth-accesskey'] !== KEY) return { status: 401, json: { error: { code: 401, message: 'Unauthorized: Invalid access key' } } };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, text: 'busy' };
    if (req.path === '/api/projects') return paged(req, projects);
    let m = req.path.match(/^\/api\/projects\/(\d+)\/(trackers|user_groups|git)$/);
    if (m) {
      if (m[2] === 'trackers') return paged(req, trackers[m[1]] || []);
      if (m[2] === 'git') return paged(req, git[m[1]] || [], true);
      return { json: groups[m[1]] || [] };
    }
    m = req.path.match(/^\/api\/trackers\/(\d+)\/artifacts$/);
    if (m) return req.query.get('values') === 'all' ? paged(req, artifacts[m[1]] || []) : { status: 400, json: { error: { code: 400, message: 'values' } } };
    return { status: 404, json: { error: { code: 404, message: 'Not Found' } } };
  };
  const advance = () => { artifacts[11].push(art(4, 'Login fails', 'New')); artifacts[11][0].status = 'Closed'; };
  return { handler, key: KEY, advance };
};

module.exports = { createTuleapApi, ORIGIN };
