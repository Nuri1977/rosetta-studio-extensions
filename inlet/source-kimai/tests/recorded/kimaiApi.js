'use strict';
// Recorded Kimai API (2.x) for the tests, written by hand in the shape of
// Kimai's API documentation (www.kimai.org/documentation/rest-api.html); NOT
// captured from a real server. Every name in it is made up.
//
// Bearer token on <kimai>/api. Lists are plain arrays; timesheets take page
// and size and send X-Page / X-Total-Count / X-Total-Pages headers, and a
// begin filter in local HTML5 form (2026-01-01T00:00:00). Errors are
// { code, message }; one 429 on the way.

const ORIGIN = 'https://time.example.com';
const TOKEN = 'kimaitoken1';
const DAY = 86400000;
const local = (t) => new Date(t).toISOString().slice(0, 19);
const kimaiTime = (t) => `${local(t)}+0000`;

const createKimaiApi = () => {
  let calls = 0;
  const T0 = Date.now() - 30 * DAY;
  const timesheets = [];
  const addEntry = (t) => timesheets.push({ id: timesheets.length + 1, begin: kimaiTime(t), end: kimaiTime(t + 3600000), duration: 3600, description: 'Coding', user: 1, project: 1, activity: 1, rate: 80, internalRate: 50, fixedRate: null, hourlyRate: 80, exported: false, billable: true, tags: ['dev'], metaFields: [] });
  for (let k = 0; k < 200; k += 1) addEntry(T0 + k * 3600000);
  const customers = [{ id: 1, name: 'Acme', number: 'C-1', comment: null, visible: true, billable: true, currency: 'EUR', color: '#3366ff' }, { id: 2, name: 'Old client', number: 'C-2', comment: null, visible: false, billable: true, currency: 'EUR', color: null }];
  const projects = [{ id: 1, name: 'Website', number: 'P-1', customer: 1, parentTitle: 'Acme', comment: null, visible: true, billable: true, globalActivities: true, start: null, end: null, color: null }];
  const activities = [{ id: 1, name: 'Development', project: null, parentTitle: null, number: null, comment: null, visible: true, billable: true, color: null }];
  const users = [{ id: 1, username: 'pat', alias: 'Pat Doe', title: null, accountNumber: '001', initials: 'PD', enabled: true, color: '#999999' }];
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { code: 401, message: 'Invalid credentials.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { code: 429, message: 'Too many requests' } };
    const simple = { '/api/customers': customers, '/api/projects': projects, '/api/activities': activities, '/api/users': users };
    if (req.path === '/api/users/me') return { json: users[0] };
    if (simple[req.path]) return { json: req.query.get('visible') === '3' ? simple[req.path] : simple[req.path].filter((r) => r.visible !== false) };
    if (req.path === '/api/timesheets') {
      const begin = req.query.get('begin');
      if (begin && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(begin)) return { status: 400, json: { code: 400, message: 'Invalid begin' } };
      const l = timesheets.filter((r) => !begin || r.begin.slice(0, 19) >= begin);
      const size = Number(req.query.get('size') || 50);
      const page = Number(req.query.get('page') || 1);
      const pages = Math.max(1, Math.ceil(l.length / size));
      if (page > pages) return { status: 404, json: { code: 404, message: 'Not Found' } };
      return { headers: { 'x-page': String(page), 'x-total-count': String(l.length), 'x-total-pages': String(pages), 'x-per-page': String(size) }, json: l.slice((page - 1) * size, page * size) };
    }
    return { status: 404, json: { code: 404, message: 'Not Found' } };
  };
  return { token: TOKEN, handler, advance: () => addEntry(Date.now() - 2 * 3600000) };
};

module.exports = { createKimaiApi, ORIGIN };
