'use strict';
// Recorded Rocketlane answers for the tests, written by hand in the shape of
// Rocketlane's API documentation (developer.rocketlane.com); NOT captured from
// a real account. Every name in it is made up.
//
// The key goes in the api-key header. Lists answer { data: [...], pagination:
// { pageSize, hasMore, nextPageToken, totalRecordCount } } and page with
// pageSize and pageToken. Times are epoch milliseconds, dates YYYY-MM-DD.
// Errors are { errors: [{ errorCode, errorMessage }] }; one 429 on the way.

const ORIGIN = 'https://api.rocketlane.com';
const KEY = 'rocketlane_recorded_key';
const T0 = Date.UTC(2026, 5, 1);
const H = 3600000;
const day = (t) => new Date(t).toISOString().slice(0, 10);

const createRocketlaneApi = () => {
  let calls = 0;
  const projects = [];
  for (let k = 1; k <= 12; k += 1) projects.push({ projectId: 100 + k, projectName: `Onboarding ${k}`, startDate: day(T0), dueDate: day(T0 + 60 * 24 * H), status: { value: 2, label: k % 4 ? 'In progress' : 'Completed' }, customer: { companyId: 500 + k, companyName: `Client ${k}` }, owner: { userId: 1, emailId: 'pm@co.example', firstName: 'Ida', lastName: 'Fox' }, archived: false, projectFee: 12000, budgetedHours: 80, annualizedRecurringRevenue: 30000, fields: [{ fieldId: 9, fieldLabel: 'Tier', fieldValue: 'Gold' }], createdAt: T0, updatedAt: T0 + k * H });
  const tasks = [];
  for (let k = 1; k <= 230; k += 1) tasks.push({ taskId: 9000 + k, taskName: `Step ${k}`, project: { projectId: 100 + 1 + (k % 12), projectName: 'Onboarding' }, phase: { phaseId: 40 + (k % 3), phaseName: ['Kickoff', 'Setup', 'Go live'][k % 3] }, status: { value: 1, label: k % 5 ? 'To do' : 'Done' }, type: 'TASK', startDate: day(T0), dueDate: day(T0 + k * 6 * H), effortInMinutes: 60, progress: k % 5 ? 0 : 100, archived: false, assignees: { members: [{ userId: 2, emailId: 'cs@co.example' }] }, createdAt: T0, updatedAt: T0 + k * H });
  const users = [1, 2, 3, 4].map((k) => ({ userId: k, emailId: `u${k}@co.example`, firstName: 'Ida', lastName: `F${k}`, type: k < 4 ? 'TEAM_MEMBER' : 'CUSTOMER', status: 'ACTIVE', role: { roleId: 1, roleName: 'Admin' }, company: { companyId: 1, companyName: 'Acme' }, createdAt: T0, updatedAt: T0 }));
  const entry = (k) => ({ timeEntryId: 70000 + k, date: day(T0 + k * 24 * H), minutes: 30 + k, activityName: null, billable: k % 2 === 0, notes: 'Call', project: { projectId: 101, projectName: 'Onboarding 1' }, task: { taskId: 9001, taskName: 'Step 1' }, user: { userId: 2, emailId: 'u2@co.example' }, createdAt: T0 + k * H, updatedAt: T0 + k * H });
  const entries = [];
  for (let k = 1; k <= 40; k += 1) entries.push(entry(k));
  const page = (rows, q) => {
    const size = Number(q.get('pageSize') || 100);
    const from = q.get('pageToken') ? Number(q.get('pageToken').replace('tok-', '')) : 0;
    const more = from + size < rows.length;
    return { json: { data: rows.slice(from, from + size), pagination: { pageSize: size, hasMore: more, nextPageToken: more ? `tok-${from + size}` : null, totalRecordCount: rows.length } } };
  };
  const handler = (req) => {
    if (req.headers['api-key'] !== KEY) return { status: 401, json: { errors: [{ errorCode: 'UNAUTHORIZED', errorMessage: 'Invalid API key' }] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: [{ errorMessage: 'Too many requests' }] } };
    const rows = { '/api/1.0/projects': projects, '/api/1.0/tasks': tasks, '/api/1.0/users': users, '/api/1.0/time-entries': entries }[req.path];
    return rows ? page(rows, req.query) : { status: 404, json: { errors: [{ errorMessage: 'Not found' }] } };
  };
  const advance = () => {
    entries.push(entry(41));
    tasks[0].status = { value: 3, label: 'Done' };
  };
  return { key: KEY, handler, advance };
};

module.exports = { createRocketlaneApi, ORIGIN };
