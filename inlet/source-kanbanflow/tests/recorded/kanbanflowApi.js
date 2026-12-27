'use strict';
// Recorded KanbanFlow API for the tests, written by hand in the shape of
// KanbanFlow's API documentation (kanbanflow.com/api); NOT captured from a real
// account. Every name in it is made up.
//
// HTTP basic sign-in with the user name "apiToken" and a board's token.
// /tasks?columnId=… answers a list with one entry for the column,
// { columnId, columnName, tasksLimited, tasks, nextTaskId }, and takes limit
// (at most 100) and startTaskId for the next page.

const ORIGIN = 'https://kanbanflow.com';
const TOKEN = 'kanbanflow_recorded_token';
const AUTH = `Basic ${Buffer.from(`apiToken:${TOKEN}`).toString('base64')}`;

const createKanbanFlowApi = () => {
  let calls = 0;
  const columns = [['c1', 'To-do'], ['c2', 'Do today'], ['c3', 'Done']].map(([uniqueId, name]) => ({ uniqueId, name }));
  const tasks = { c1: [], c2: [], c3: [] };
  const add = (col, k) => tasks[col].push({ _id: `t${col}${k}`, name: `Task ${k}`, description: '', color: k % 2 ? 'green' : 'yellow', columnId: col, swimlaneId: 's1', totalSecondsSpent: k * 60, totalSecondsEstimate: 3600, responsibleUserId: 'u1', groupingDate: col === 'c3' ? '2026-01-02' : undefined, dates: k === 1 ? [{ targetColumnId: 'c3', status: 'active', dateType: 'dueDate', dueTimestamp: '2026-02-01T12:00:00Z', dueTimestampLocal: '2026-02-01T13:00:00+01:00' }] : [], subTasks: [{ name: 'Check', finished: k % 3 === 0 }], labels: k % 4 ? [] : [{ name: 'urgent', pinned: false }], collaborators: [] });
  for (let k = 0; k < 230; k += 1) add('c1', k);
  for (let k = 0; k < 12; k += 1) add('c2', k);
  for (let k = 0; k < 40; k += 1) add('c3', k);
  const board = () => ({ _id: 'b1', name: 'Team board', columns, swimlanes: [{ uniqueId: 's1', name: 'Main' }], colors: [{ name: 'Green', value: 'green' }] });
  const handler = (req) => {
    if (req.headers.authorization !== AUTH) return { status: 401, json: { errors: [{ message: 'Invalid API token' }] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: [{ message: 'Too many requests' }] } };
    if (req.path === '/api/v1/board') return { json: board() };
    if (req.path === '/api/v1/users') return { json: [{ _id: 'u1', fullName: 'Ada Lee', email: 'ada@example.com' }, { _id: 'u2', fullName: 'Bo Ray', email: 'bo@example.com' }] };
    if (req.path !== '/api/v1/tasks') return { status: 404, json: { errors: [{ message: 'Not found' }] } };
    const col = req.query.get('columnId');
    const all = tasks[col] || [];
    const limit = Math.min(Number(req.query.get('limit') || 100), 100);
    const startId = req.query.get('startTaskId');
    const start = startId ? all.findIndex((t) => t._id === startId) : 0;
    const page = all.slice(start, start + limit);
    const next = all[start + limit];
    const name = (columns.find((c) => c.uniqueId === col) || {}).name;
    return { json: [{ columnId: col, columnName: name, tasksLimited: Boolean(next), tasks: page, ...(next ? { nextTaskId: next._id } : {}) }] };
  };
  return { token: TOKEN, handler, advance: () => { add('c2', 12); tasks.c1[5].name = 'Task 5, renamed'; } };
};

module.exports = { createKanbanFlowApi, ORIGIN };
