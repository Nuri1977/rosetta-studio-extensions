'use strict';
// Recorded MeisterTask API for the tests, written by hand in the shape of
// MeisterTask's API documentation (developers.meistertask.com); NOT captured
// from a real account. Every name in it is made up.
//
// A bearer token on www.meistertask.com/api. Lists answer a plain array and
// take page and items_per_page (at most 50 here); /projects and /tasks also
// take status (all for every status).

const ORIGIN = 'https://www.meistertask.com';
const TOKEN = 'meistertask_recorded_token';
const iso = (t) => new Date(t).toISOString();
const T0 = Date.UTC(2026, 0, 1);

const createMeisterTaskApi = () => {
  let calls = 0;
  const projects = [1, 2, 3].map((k) => ({ id: 100 + k, token: `pt${k}`, name: `Project ${k}`, notes: '', status: k === 3 ? 4 : 1, created_at: iso(T0), updated_at: iso(T0) }));
  const sections = {};
  const labels = {};
  projects.forEach((p) => {
    sections[p.id] = ['Open', 'In progress', 'Done'].map((name, i) => ({ id: p.id * 10 + i, name, description: null, project_id: p.id, sequence: i, status: 1, color: 'd93651', created_at: iso(T0), updated_at: iso(T0) }));
    labels[p.id] = p.id === 101 ? [{ id: 9001, name: 'Urgent', color: 'ff0000', project_id: 101, created_at: iso(T0), updated_at: iso(T0) }] : [];
  });
  const tasks = [];
  const add = (k) => tasks.push({ id: 5000 + k, token: `tt${k}`, name: `Task ${k}`, notes: '', status: [1, 2, 18][k % 3], project_id: 101 + (k % 3), section_id: (101 + (k % 3)) * 10 + (k % 3), section_name: ['Open', 'In progress', 'Done'][k % 3], assigned_to_id: k % 2 ? 70 : null, due: k % 10 ? null : iso(T0 + 7 * 86400000), sequence: k, tracked_time: k * 30, created_at: iso(T0 + k * 60000), updated_at: iso(T0 + k * 60000), status_updated_at: iso(T0 + k * 60000) });
  for (let k = 0; k < 175; k += 1) add(k);
  const persons = [{ id: 70, firstname: 'Ada', lastname: 'Lee', email: 'ada@example.com', created_at: iso(T0), updated_at: iso(T0) }, { id: 71, firstname: 'Bo', lastname: 'Ray', email: 'bo@example.com', created_at: iso(T0), updated_at: iso(T0) }];
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { errors: [{ message: 'Invalid access token' }] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: [{ message: 'Rate limit exceeded' }] } };
    const per = Math.min(Number(req.query.get('items_per_page') || 20), 50);
    const page = Number(req.query.get('page') || 1);
    const list = (all) => ({ json: all.slice((page - 1) * per, page * per) });
    const p = req.path.replace('/api', '');
    const all = req.query.get('status') === 'all';
    if (p === '/projects') return list(projects.filter((x) => all || x.status === 1));
    if (p === '/persons') return list(persons);
    if (p === '/tasks') return list(tasks.filter((t) => all || t.status === 1));
    const m = p.match(/^\/projects\/(\d+)\/(sections|labels)$/);
    if (m) return list((m[2] === 'sections' ? sections : labels)[m[1]] || []);
    return { status: 404, json: { errors: [{ message: 'Not found' }] } };
  };
  return { token: TOKEN, handler, advance: () => { add(175); tasks[6].status = 2; } };
};

module.exports = { createMeisterTaskApi, ORIGIN };
