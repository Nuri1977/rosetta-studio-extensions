'use strict';
// Recorded Userback REST API (1.0) for the tests, written by hand in the shape
// of Userback's API reference (docs.userback.io/reference); NOT captured from a
// real workspace. Every name in it is made up.
//
// Bearer API token on rest.userback.io/1.0. Lists take page and limit (at most
// 50) and answer { _links, _pagination: { totalPages, totalRecords, pageSize,
// records, pageNumber }, data }. Errors are { message, status }; one 429 on
// the way.

const ORIGIN = 'https://rest.userback.io';
const KEY = 'ub_recorded_token';
const iso = (t) => new Date(t).toISOString();
const T0 = Date.UTC(2026, 0, 1);

const createUserbackApi = () => {
  let calls = 0;
  const projects = [1, 2, 3].map((k) => ({ id: k, name: `App ${k}`, url: `https://app${k}.example.com`, logo: null, isArchived: k === 3, created: iso(T0 + k * 3600000), createdBy: 7 }));
  const feedback = [];
  const add = (k) => feedback.push({ id: 1000 + k, feedbackKey: `APP-${k + 1}`, projectId: (k % 3) + 1, assigneeId: k % 2 ? 7 : null, feedbackType: ['General', 'Bug', 'Idea', 'Task'][k % 4], title: `Feedback ${k}`, description: `Something about page ${k}`, email: `user${k}@example.com`, name: `User ${k}`, userIdentification: null, priority: ['low', 'neutral', 'high', 'urgent'][k % 4], category: 'UI', rating: k % 5 ? '' : '4', isPinned: k === 0, isShared: false, isPortalApproved: false, voteCount: k % 7, pageUrl: `https://app1.example.com/p/${k}`, dueDate: k === 1 ? '2026-03-01' : null, created: iso(T0 + k * 60000), modified: iso(T0 + k * 60000), Workflow: { id: 1 + (k % 3), name: ['Open', 'In progress', 'Closed'][k % 3], sort: k % 3, color: '#ccc' }, Screenshots: [{ id: k, url: `https://cdn.example.com/s${k}.png`, width: 800, height: 600, created: iso(T0) }], Session: { pageTitle: 'Home', windowWidth: 1280 }, Location: { city: 'Skopje', countryCode: 'MK' } });
  for (let k = 0; k < 123; k += 1) add(k);
  const page = (rows, q) => {
    const limit = Math.min(Number(q.get('limit') || 25), 50);
    const n = Number(q.get('page') || 1);
    const totalPages = Math.max(1, Math.ceil(rows.length / limit));
    const data = rows.slice((n - 1) * limit, n * limit);
    return { json: { _links: { self: 'x' }, _pagination: { totalPages, totalRecords: rows.length, pageSize: limit, records: data.length, pageNumber: n }, data } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { message: 'Invalid API token', status: 401 } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests', status: 429 } };
    if (req.path === '/1.0/feedback') return page(feedback, req.query);
    if (req.path === '/1.0/project') return page(projects, req.query);
    return { status: 404, json: { message: 'Not found', status: 404 } };
  };
  return { key: KEY, handler, advance: () => { add(123); feedback[2].title = 'Feedback 2, edited'; } };
};

module.exports = { createUserbackApi, ORIGIN };
