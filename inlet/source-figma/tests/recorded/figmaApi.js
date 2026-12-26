'use strict';
// Recorded Figma REST API for the tests, written by hand in the shape of
// Figma's API documentation (www.figma.com/developers/api); NOT captured from
// a real account. Every name and address in it is made up.
//
// X-Figma-Token header. Projects and files are listed per team and project;
// versions page by a next_page link; team components page by meta.cursor.after.
// Errors are { status, err }; one 429.

const ORIGIN = 'https://api.figma.com';
const TOKEN = 'figd_recorded';
const HOUR = 3600 * 1000;

const createFigmaApi = () => {
  let calls = 0;
  const T0 = Date.now() - 20 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString().replace('.000Z', 'Z');
  const user = (k) => ({ id: `u${k}`, handle: `Designer ${k}`, img_url: `https://img.example.com/u${k}.png` });
  const projects = { 101: [{ id: '501', name: 'Web' }, { id: '502', name: 'Mobile' }], 202: [{ id: '503', name: 'Brand' }] };
  const file = (key, k) => ({ key, name: `File ${key}`, thumbnail_url: `https://img.example.com/${key}.png`, last_modified: iso(T0 + k * HOUR) });
  const files = { 501: [file('F1', 1), file('F2', 2)], 502: [file('F3', 3)], 503: [] };
  const version = (key, k) => ({ id: `${key}-v${k}`, created_at: iso(T0 + k * HOUR), label: k % 10 ? null : `Release ${k}`, description: k % 10 ? null : 'Named version', user: user(k % 3) });
  const versions = { F1: Array.from({ length: 45 }, (_, k) => version('F1', 45 - k)), F2: [version('F2', 1)], F3: [] };
  const comment = (key, k) => ({ id: `${key}-c${k}`, file_key: key, parent_id: k === 2 ? `${key}-c1` : '', message: `Comment ${k}`, order_id: String(k), created_at: iso(T0 + k * HOUR), resolved_at: k === 1 ? iso(T0 + 50 * HOUR) : null, user: user(k), client_meta: { x: 10 * k, y: 20 }, reactions: [] });
  const comments = { F1: [comment('F1', 1), comment('F1', 2)], F2: [comment('F2', 3)], F3: [] };
  const component = (team, k) => ({ key: `${team}-k${k}`, file_key: 'F1', node_id: `1:${k}`, thumbnail_url: `https://img.example.com/k${k}.png`, name: `Button ${k}`, description: '', created_at: iso(T0), updated_at: iso(T0 + k * HOUR), user: user(1), containing_frame: { name: 'Buttons', nodeId: '1:0', pageName: 'Components' } });
  const components = { 101: Array.from({ length: 45 }, (_, k) => component(101, k + 1)), 202: [] };
  const handler = (req) => {
    if (req.headers['x-figma-token'] !== TOKEN) return { status: 403, json: { status: 403, err: 'Invalid token' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { status: 429, err: 'Rate limit exceeded' } };
    if (req.path === '/v1/me') return { json: { id: 'u0', email: 'me@example.com', handle: 'Designer 0', img_url: '' } };
    let m = req.path.match(/^\/v1\/teams\/(\d+)\/projects$/);
    if (m) return { json: { name: `Team ${m[1]}`, projects: projects[m[1]] || [] } };
    m = req.path.match(/^\/v1\/teams\/(\d+)\/components$/);
    if (m) {
      const all = components[m[1]] || [];
      const after = Number(req.query.get('after') || 0);
      const size = Number(req.query.get('page_size'));
      const page = all.slice(after, after + size);
      return { json: { status: 200, error: false, meta: { components: page, cursor: page.length === size ? { before: after, after: after + size } : {} } } };
    }
    m = req.path.match(/^\/v1\/projects\/(\d+)\/files$/);
    if (m) return { json: { name: 'Project', files: files[m[1]] || [] } };
    m = req.path.match(/^\/v1\/files\/(\w+)\/versions$/);
    if (m) {
      const all = versions[m[1]] || [];
      const size = Number(req.query.get('page_size') || 30);
      const from = req.query.get('before') ? all.findIndex((v) => v.id === req.query.get('before')) + 1 : 0;
      const page = all.slice(from, from + size);
      const more = from + size < all.length;
      return { json: { versions: page, pagination: { prev_page: null, next_page: more ? `${ORIGIN}/v1/files/${m[1]}/versions?page_size=${size}&before=${page[page.length - 1].id}` : null } } };
    }
    m = req.path.match(/^\/v1\/files\/(\w+)\/comments$/);
    if (m) return { json: { comments: comments[m[1]] || [] } };
    return { status: 404, json: { status: 404, err: 'Not found' } };
  };
  return { handler, token: TOKEN, advance: () => comments.F3.push(comment('F3', 9)) };
};

module.exports = { createFigmaApi, ORIGIN };
