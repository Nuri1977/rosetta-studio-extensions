'use strict';
// Recorded Zeplin API v1 for the tests, written by hand in the shape of
// Zeplin's API documentation (docs.zeplin.dev); NOT captured from a real
// account. Every name and address in it is made up.
//
// Bearer token. Lists are arrays paged by limit and offset. Times are seconds
// since 1970. Errors are { message, detail }; one 429.

const ORIGIN = 'https://api.zeplin.dev';
const TOKEN = 'zplnt_recorded';
const HOUR = 3600;

const createZeplinApi = () => {
  let calls = 0;
  const T0 = Math.floor(Date.now() / 1000) - 20 * 24 * HOUR;
  const org = { id: 'o1', name: 'Example Studio' };
  const project = (k) => ({ id: `p${k}`, name: `Project ${k}`, description: '', platform: k === 2 ? 'ios' : 'web', status: 'active', created: T0 + k * HOUR, updated: T0 + (k + 5) * HOUR, number_of_members: 2, number_of_screens: k === 1 ? 120 : 1, number_of_components: 1, number_of_connected_components: 0, number_of_text_styles: 3, number_of_colors: 2, number_of_spacing_tokens: 0, organization: k === 2 ? undefined : org, linked_styleguide: k === 1 ? { id: 's1' } : null });
  const projects = [project(1), project(2)];
  const screen = (p, k) => ({ id: `${p}-sc${k}`, name: `Screen ${k}`, description: '', tags: k % 2 ? ['home'] : [], image: { width: 1440, height: 900, original_url: `https://img.example.com/${p}/${k}.png` }, created: T0 + k * 60, updated: T0 + k * 120, number_of_versions: 1, number_of_notes: k % 3, section: k % 4 ? { id: 'sec1' } : null });
  const screens = { p1: Array.from({ length: 120 }, (_, k) => screen('p1', k + 1)), p2: [screen('p2', 1)] };
  const components = { p1: [{ id: 'c1', name: 'Button', description: 'Primary', created: T0, updated: T0 + HOUR, image: { original_url: 'https://img.example.com/c1.png' }, section: { id: 'cs1' } }], p2: [] };
  const colors = { p1: [{ id: 'col1', name: 'Brand red', created: T0, r: 238, g: 103, b: 35, a: 1, source_id: null }, { id: 'col2', name: 'Shade', created: T0, r: 0, g: 0, b: 0, a: 0.4 }], p2: [] };
  const member = (k, role) => ({ user: { id: `u${k}`, email: `user${k}@example.com`, username: `user${k}` }, role });
  const members = { p1: [member(1, 'owner'), member(2, 'editor')], p2: [member(1, 'owner')] };
  const styleguides = [{ id: 's1', name: 'Design system', description: '', platform: 'base', status: 'active', created: T0, updated: T0 + 2 * HOUR, number_of_members: 3, number_of_components: 10, number_of_text_styles: 4, number_of_colors: 8, organization: org, parent: null }];
  const page = (all, req) => { const limit = Number(req.query.get('limit') || 30); const offset = Number(req.query.get('offset') || 0); return { json: all.slice(offset, offset + limit) }; };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { message: 'Unauthorized', detail: 'Invalid access token' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests' } };
    if (req.path === '/v1/users/me') return { json: { id: 'u1', email: 'user1@example.com', username: 'user1', emotar: '' } };
    if (req.path === '/v1/projects') return page(projects, req);
    if (req.path === '/v1/styleguides') return page(styleguides, req);
    const m = req.path.match(/^\/v1\/projects\/(\w+)\/(screens|components|colors|members)$/);
    if (m) { const src = { screens, components, colors, members }[m[2]]; if (src[m[1]]) return page(src[m[1]], req); }
    return { status: 404, json: { message: 'Not found', detail: 'Resource not found' } };
  };
  return { handler, token: TOKEN, advance: () => screens.p2.push(screen('p2', 2)) };
};

module.exports = { createZeplinApi, ORIGIN };
