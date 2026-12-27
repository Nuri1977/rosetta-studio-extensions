'use strict';
// Recorded PeopleForce API for the tests, written by hand in the shape of
// PeopleForce's API documentation (developer.peopleforce.io, public API v2);
// NOT captured from a real account. Every name in it is made up.
//
// The key goes in the X-API-KEY header. Lists answer
// { data, metadata: { pagination: { page, pages, count, items } } }, 50 to a
// page, and take page.

const ORIGIN = 'https://app.peopleforce.io';
const KEY = 'peopleforce_recorded_key';
const iso = (t) => new Date(t).toISOString();
const T0 = Date.UTC(2026, 0, 1);

const createPeopleForceApi = () => {
  let calls = 0;
  const data = { employees: [], departments: [], positions: [], locations: [], leave_requests: [] };
  const addEmployee = (k) => data.employees.push({ id: 100 + k, active: k % 10 !== 9, full_name: `Person ${k}`, first_name: 'Person', last_name: `${k}`, email: `p${k}@example.com`, employee_number: `E${k}`, hired_on: '2025-03-01', probation_ends_on: '2025-06-01', employment_type: { id: 1, name: 'Full-time' }, position: { id: 10 + (k % 4), name: `Role ${k % 4}` }, department: { id: 20 + (k % 3), name: `Team ${k % 3}` }, location: { id: 30, name: 'Skopje' }, division: null, reporting_to: k ? { id: 100, full_name: 'Person 0' } : null, created_at: iso(T0), updated_at: iso(T0 + k * 1000) });
  for (let k = 0; k < 120; k += 1) addEmployee(k);
  data.departments = [0, 1, 2].map((k) => ({ id: 20 + k, name: `Team ${k}`, parent_id: k ? 20 : null, manager_id: 100, created_at: iso(T0), updated_at: iso(T0) }));
  data.positions = [0, 1, 2, 3].map((k) => ({ id: 10 + k, name: `Role ${k}`, created_at: iso(T0), updated_at: iso(T0) }));
  data.locations = [{ id: 30, name: 'Skopje', created_at: iso(T0), updated_at: iso(T0) }];
  data.leave_requests = Array.from({ length: 8 }, (_, k) => ({ id: 400 + k, employee_id: 100 + k, leave_type: { id: 2, name: 'Vacation' }, state: k % 2 ? 'approved' : 'pending', amount: 1.5 + k, tracking_time_in: 'days', starts_on: '2026-02-02', ends_on: '2026-02-03', comment: null, created_at: iso(T0), updated_at: iso(T0) }));
  const handler = (req) => {
    if (req.headers['x-api-key'] !== KEY) return { status: 401, json: { message: 'Unauthorized' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests' } };
    const name = req.path.replace('/api/public/v2/', '');
    if (!data[name]) return { status: 404, json: { message: 'Not found' } };
    const all = data[name];
    const page = Number(req.query.get('page') || 1);
    const pages = Math.max(1, Math.ceil(all.length / 50));
    return { json: { data: all.slice((page - 1) * 50, page * 50), metadata: { pagination: { page, pages, count: all.length, items: 50 } } } };
  };
  return { key: KEY, handler, advance: () => { addEmployee(120); data.employees[7].last_name = '7, renamed'; } };
};

module.exports = { createPeopleForceApi, ORIGIN };
