'use strict';
// Recorded Taskade API for the tests, written by hand in the shape of
// Taskade's API documentation (developers.taskade.com, v1); NOT captured from
// a real account. Every name in it is made up.
//
// A bearer token on www.taskade.com/api/v1. Every list answers
// { ok: true, items }. /projects/<id>/tasks takes limit (at most 100) and after
// (a task id: the tasks after it).

const ORIGIN = 'https://www.taskade.com';
const TOKEN = 'taskade_recorded_token';

const createTaskadeApi = () => {
  let calls = 0;
  const workspaces = [{ id: 'w1', name: 'Home' }, { id: 'w2', name: 'Team' }];
  const folders = { w1: [{ id: 'fo1', name: 'Personal' }], w2: [{ id: 'fo2', name: 'Product' }, { id: 'fo3', name: 'Ops' }] };
  const projects = { fo1: [{ id: 'p1', name: 'Groceries' }], fo2: [{ id: 'p2', name: 'Roadmap' }, { id: 'p3', name: 'Launch' }], fo3: [] };
  const tasks = { p1: [], p2: [], p3: [] };
  const add = (p, k) => tasks[p].push({ id: `${p}t${k}`, text: `Task ${k}`, parentId: k % 5 ? `${p}t${k - (k % 5)}` : null, completed: k % 3 === 0 });
  for (let k = 0; k < 8; k += 1) add('p1', k);
  for (let k = 0; k < 230; k += 1) add('p2', k);
  for (let k = 0; k < 100; k += 1) add('p3', k);
  const ok = (items) => ({ json: { ok: true, items } });
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { ok: false, message: 'Unauthorized' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { ok: false, message: 'Too many requests' } };
    const p = req.path.replace('/api/v1', '');
    if (p === '/workspaces') return ok(workspaces);
    let m = p.match(/^\/workspaces\/(\w+)\/folders$/);
    if (m && folders[m[1]]) return ok(folders[m[1]]);
    m = p.match(/^\/folders\/(\w+)\/projects$/);
    if (m && projects[m[1]]) return ok(projects[m[1]]);
    m = p.match(/^\/projects\/(\w+)\/tasks$/);
    if (!m || !tasks[m[1]]) return { status: 404, json: { ok: false, message: 'Not found' } };
    const all = tasks[m[1]];
    const after = req.query.get('after');
    const start = after ? all.findIndex((t) => t.id === after) + 1 : 0;
    return ok(all.slice(start, start + Math.min(Number(req.query.get('limit') || 100), 100)));
  };
  return { token: TOKEN, handler, advance: () => { add('p1', 8); tasks.p2[4].text = 'Task 4, renamed'; } };
};

module.exports = { createTaskadeApi, ORIGIN };
