'use strict';
// Recorded Planday answers for the tests, written by hand in the shape of
// Planday's Open API documentation (openapi.planday.com); NOT captured from a
// real portal. Every name in it is made up.
//
// A refresh token is swapped at id.planday.com/connect/token for an access
// token, sent with the app's X-ClientId header. Lists answer
// { paging: { offset, limit, total }, data } and page with limit and offset;
// shifts and punch clock records take from and to (YYYY-MM-DD, both kept).
// One 429 on the way.

const ORIGIN = 'https://openapi.planday.com';
const ID_ORIGIN = 'https://id.planday.com';
const CLIENT = 'planday-app-1';
const REFRESH = 'planday_recorded_refresh';
const ACCESS = 'planday_recorded_access';
const T0 = Date.UTC(2026, 0, 1);
const H = 3600000;
const D = 24 * H;
const day = (t) => new Date(t).toISOString().slice(0, 10);
const iso = (t) => new Date(t).toISOString().slice(0, 19);

const createPlandayApi = () => {
  let calls = 0;
  const employees = [];
  for (let k = 1; k <= 120; k += 1) employees.push({ id: k, firstName: `Ola ${k}`, lastName: 'Berg', userName: `ola${k}@co.example`, email: `ola${k}@co.example`, cellPhone: '12345678', salaryIdentifier: `S${k}`, employeeTypeId: 1, primaryDepartmentId: 1 + (k % 2), departments: [1 + (k % 2)], employeeGroups: [1], hiredFrom: '2025-02-01', dateTimeCreated: iso(T0 - 300 * D), dateTimeModified: iso(T0) });
  const shift = (k) => ({ id: 1000 + k, status: k % 4 ? 'Assigned' : 'Open', date: day(T0 + k * D), startDateTime: iso(T0 + k * D + 8 * H), endDateTime: iso(T0 + k * D + 16 * H), employeeId: k % 4 ? 1 + (k % 5) : null, departmentId: 1, employeeGroupId: 1, positionId: 2, shiftTypeId: null, comment: '', dateTimeCreated: iso(T0 - D), dateTimeModified: iso(T0 - D) });
  const shifts = [];
  for (let k = 0; k < 40; k += 1) shifts.push(shift(k));
  const punches = [];
  for (let k = 0; k < 10; k += 1) punches.push({ id: 7000 + k, employeeId: 1 + (k % 5), shiftId: 1000 + k, departmentId: 1, startDateTime: iso(T0 + k * D + 8 * H + 120000), endDateTime: iso(T0 + k * D + 16 * H), isApproved: k % 2 === 0, comment: null });
  const lists = {
    '/hr/v1.0/employees': () => employees,
    '/hr/v1.0/departments': () => [{ id: 1, name: 'Kitchen', number: '10' }, { id: 2, name: 'Bar', number: '20' }],
    '/hr/v1.0/employeegroups': () => [1, 2, 3].map((id) => ({ id, name: `Group ${id}` })),
    '/scheduling/v1.0/positions': () => [1, 2, 3, 4].map((id) => ({ id, name: `Position ${id}`, departmentId: 1, employeeGroupId: 1, color: '#336699', isActive: id !== 4 })),
  };
  const dated = { '/scheduling/v1.0/shifts': [shifts, (s) => s.date], '/punchclock/v1.0/punchclockshifts': [punches, (p) => p.startDateTime.slice(0, 10)] };
  const page = (rows, q) => {
    const offset = Number(q.get('offset') || 0);
    const limit = Number(q.get('limit') || 50);
    return { json: { paging: { offset, limit, total: rows.length }, data: rows.slice(offset, offset + limit) } };
  };
  const token = (req) => {
    const f = new URLSearchParams(req.text);
    if (f.get('grant_type') !== 'refresh_token' || f.get('client_id') !== CLIENT || f.get('refresh_token') !== REFRESH) return { status: 400, json: { error: 'invalid_grant' } };
    return { json: { access_token: ACCESS, token_type: 'Bearer', expires_in: 3600 } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${ACCESS}` || req.headers['x-clientid'] !== CLIENT) return { status: 401, json: { message: 'Unauthorized' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests' } };
    if (lists[req.path]) return page(lists[req.path](), req.query);
    const d = dated[req.path];
    if (!d) return { status: 404, json: { message: 'Not found' } };
    const from = req.query.get('from');
    const to = req.query.get('to');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(from || '') || !/^\d{4}-\d{2}-\d{2}$/.test(to || '')) return { status: 400, json: { message: 'from and to are required' } };
    return page(d[0].filter((x) => d[1](x) >= from && d[1](x) <= to), req.query);
  };
  const advance = () => {
    shifts.push(shift(45));
    shifts[3].employeeId = 9;
  };
  return { clientId: CLIENT, refresh: REFRESH, handler, token, advance };
};

module.exports = { createPlandayApi, ORIGIN, ID_ORIGIN };
