'use strict';
// Recorded Deputy resource API (v1) for the tests, written by hand in the
// shape of Deputy's API documentation (developer.deputy.com); NOT captured
// from a real install. Every name in it is made up.
//
// Bearer token on https://<install>/api/v1. POST /resource/<Object>/QUERY
// takes { search, sort, start, max (at most 500) } and answers a bare list;
// a Modified search with type "ge" filters by change time. Errors are
// { error: { code, message } }; one 429 on the way.

const ORIGIN = 'https://acme.au.deputy.com';
const TOKEN = 'deputy_recorded_token';
const iso = (t) => new Date(t).toISOString().replace('.000Z', '+00:00');
const T0 = Date.UTC(2026, 0, 1);
const H = 3600000;
const D = 24 * H;

const createDeputyApi = () => {
  let calls = 0;
  const st = (k) => ({ Created: iso(T0 + k * H), Modified: iso(T0 + k * H) });
  const data = {
    Employee: [1, 2, 3].map((k) => ({ Id: k, Company: 1, FirstName: 'Kim', LastName: `${k}`, DisplayName: `Kim ${k}`, Active: k !== 3, StartDate: '2025-03-01T00:00:00+00:00', TerminationDate: null, Role: 50, Position: 'Barista', Contact: 10 + k, ...st(0) })),
    Timesheet: [],
    Roster: [],
    Leave: [{ Id: 1, Employee: 2, Company: 1, LeaveRule: 1, DateStart: '2026-02-01', DateEnd: '2026-02-03', Days: 3, TotalHours: 22.8, Status: 1, Comment: 'Trip', ApprovalComment: '', ...st(5) }],
    OperationalUnit: [{ Id: 1, Company: 1, OperationalUnitName: 'Front', Active: true, ParentOperationalUnit: 0, PayrollExportName: 'FRONT', Colour: '#336699', ShowOnRoster: true, ...st(0) }],
    Company: [{ Id: 1, Portfolio: null, Code: 'CBD', Active: true, CompanyName: 'Acme Cafe CBD', TradingName: 'Acme Cafe', BusinessNumber: '', IsWorkplace: true, IsPayrollEntity: true, ...st(0) }],
  };
  const addTimesheet = (k) => data.Timesheet.push({ Id: k, Employee: 1 + (k % 3), Date: iso(T0 + Math.floor(k / 3) * D), StartTime: (T0 + k * H) / 1000, EndTime: (T0 + k * H + 8 * H) / 1000, Mealbreak: '2026-01-01T00:30:00+00:00', TotalTime: 7.5, Cost: 187.5, Roster: k, OperationalUnit: 1, EmployeeComment: null, SupervisorComment: null, Supervisor: 1, Disputed: false, TimeApproved: k % 2 === 0, TimeApprover: 1, Discarded: false, IsInProgress: false, IsLeave: false, LeaveId: null, PayRuleApproved: true, Exported: false, ...st(k) });
  for (let k = 1; k <= 520; k += 1) addTimesheet(k);
  for (let k = 1; k <= 12; k += 1) data.Roster.push({ Id: k, Date: iso(T0 + k * D), StartTime: (T0 + k * D) / 1000, EndTime: (T0 + k * D + 8 * H) / 1000, Mealbreak: '2026-01-01T00:30:00+00:00', TotalTime: 7.5, Cost: 187.5, OperationalUnit: 1, Employee: k % 4 ? 1 + (k % 3) : 0, Comment: '', Warning: '', Open: k % 4 === 0, Published: true, MatchedByTimesheet: 0, ...st(k) });
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { error: { code: 401, message: 'Invalid token' } } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: { code: 429, message: 'Too many requests' } } };
    if (req.method === 'GET' && req.path === '/api/v1/me') return { json: { Name: 'Kim 1', EmployeeId: 1, Company: 1 } };
    const m = req.method === 'POST' && req.path.match(/^\/api\/v1\/resource\/(\w+)\/QUERY$/);
    if (!m || !data[m[1]]) return { status: 404, json: { error: { code: 404, message: 'Not found' } } };
    const body = req.body || {};
    let rows = data[m[1]].slice();
    const s = body.search && body.search.s1;
    if (s && s.field === 'Modified' && s.type === 'ge') rows = rows.filter((r) => Date.parse(r.Modified) >= Date.parse(s.data));
    const [key] = Object.keys(body.sort || { Id: 'asc' });
    rows.sort((a, b) => (a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0));
    const start = Number(body.start || 0);
    const max = Math.min(Number(body.max || 500), 500);
    return { json: rows.slice(start, start + max) };
  };
  const advance = () => {
    addTimesheet(600);
    data.Employee[1].DisplayName = 'Kim Renamed';
  };
  return { token: TOKEN, handler, advance };
};

module.exports = { createDeputyApi, ORIGIN };
