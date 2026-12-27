'use strict';
// Recorded TickTick answers for the tests, written by hand in the shape of the
// TickTick Open API documentation (developer.ticktick.com/docs); NOT captured
// from a real account. Every name in it is made up.
//
// Bearer OAuth token. /project answers a bare list of lists; /project/{id}/data
// answers { project, tasks, columns } with open tasks only; "inbox" works as
// an id. Times look like 2026-01-02T09:00:00+0000. Errors are
// { errorCode, errorMessage }; one 429 on the way.

const ORIGIN = 'https://api.ticktick.com';
const TOKEN = 'ticktick_recorded_token';
const T0 = Date.UTC(2026, 0, 1);
const H = 3600000;
const tt = (t) => new Date(t).toISOString().replace('.000Z', '+0000');

const createTicktickApi = () => {
  let calls = 0;
  const projects = ['p-work', 'p-home', 'p-trips'].map((id, i) => ({ id, name: ['Work', 'Home', 'Trips'][i], color: '#F18181', closed: false, groupId: i < 2 ? 'g-1' : null, viewMode: i ? 'list' : 'kanban', permission: 'write', kind: 'TASK', sortOrder: i * 1000 }));
  const task = (k, projectId) => ({ id: `t${k}`, projectId, title: `Task ${k}`, content: '', desc: '', isAllDay: k % 2 === 0, startDate: tt(T0 + k * 24 * H), dueDate: tt(T0 + k * 24 * H + 2 * H), timeZone: 'Europe/Skopje', priority: [0, 1, 3, 5][k % 4], status: 0, completedTime: null, sortOrder: -k, columnId: projectId === 'p-work' ? 'c-1' : null, kind: 'TEXT', tags: ['team'], items: [{ id: `i${k}`, title: 'Step', status: 0 }], reminders: ['TRIGGER:PT0S'], repeatFlag: null });
  const tasks = { 'p-work': [1, 2, 3, 4, 5].map((k) => task(k, 'p-work')), 'p-home': [6, 7, 8].map((k) => task(k, 'p-home')), 'p-trips': [], inbox: [9, 10, 11, 12].map((k) => task(k, 'inbox1234')) };
  const columns = { 'p-work': [{ id: 'c-1', projectId: 'p-work', name: 'To do', sortOrder: 0 }, { id: 'c-2', projectId: 'p-work', name: 'Doing', sortOrder: 1 }], 'p-home': [{ id: 'c-3', projectId: 'p-home', name: 'Default', sortOrder: 0 }], 'p-trips': [] };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { errorCode: 'unauthorized', errorMessage: 'invalid_token' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errorMessage: 'Too many requests' } };
    if (req.path === '/open/v1/project') return { json: projects };
    const m = req.path.match(/^\/open\/v1\/project\/([\w-]+)\/data$/);
    if (!m || !tasks[m[1]]) return { status: 404, json: { errorMessage: 'Project not found' } };
    const project = projects.find((p) => p.id === m[1]) || { id: 'inbox1234', name: 'Inbox' };
    return { json: { project, tasks: tasks[m[1]], columns: columns[m[1]] || [] } };
  };
  const advance = () => {
    tasks['p-home'].push(task(13, 'p-home'));
    tasks['p-work'].shift();
    tasks['p-work'][0].title = 'Renamed';
  };
  return { token: TOKEN, handler, advance };
};

module.exports = { createTicktickApi, ORIGIN };
