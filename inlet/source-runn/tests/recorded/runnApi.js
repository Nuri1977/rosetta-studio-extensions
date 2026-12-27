'use strict';
// Recorded Runn API for the tests, written by hand in the shape of Runn's API
// v1 reference (developer.runn.io); NOT captured from a real account. Every
// name in it is made up.
//
// Bearer token and accept-version: 1.0.0 on https://api.runn.io. Lists answer
// { values, nextCursor } and take limit (200 at most) and cursor; people,
// projects and assignments also take modifiedAfter. Errors are { message };
// one 429 on the way.

const ORIGIN = 'https://api.runn.io';
const KEY = 'runn_recorded_token';
const HOUR = 3600000;
const iso = (t) => new Date(t).toISOString();

const createRunnApi = () => {
  let calls = 0;
  const T0 = Date.now() - 800 * HOUR;
  const people = [];
  const addPerson = (k, at) => people.push({ id: k, firstName: `Person`, lastName: `${k}`, email: `person${k}@example.com`, teamId: 1, isArchived: k % 50 === 0, tags: k % 3 ? [] : [{ id: 1, name: 'Design' }], references: [], holidaysGroupId: null, createdAt: iso(T0), updatedAt: iso(at) });
  for (let k = 1; k <= 260; k += 1) addPerson(k, T0 + k * 2 * HOUR);
  const projects = [1, 2, 3].map((k) => ({ id: k, name: `Project ${k}`, clientId: k === 3 ? 2 : 1, teamId: 1, rateCardId: 1, isTemplate: false, isArchived: false, isConfirmed: k !== 2, pricingModel: k === 1 ? 'tm' : 'fp', budget: 10000 * k, expensesBudget: 0, tags: [], references: [], emoji: null, createdAt: iso(T0), updatedAt: iso(T0 + k * 10 * HOUR) }));
  const assignments = [1, 2, 3, 4].map((k) => ({ id: k, personId: k, projectId: (k % 3) + 1, roleId: 1, workstreamId: null, startDate: '2026-12-01', endDate: '2027-01-31', minutesPerDay: 240 + k * 30, isBillable: true, isNonWorkingDay: false, isTemplate: false, isPlaceholder: false, note: k === 1 ? 'Kick-off' : null, createdAt: iso(T0), updatedAt: iso(T0 + k * 10 * HOUR) }));
  const clients = [{ id: 1, name: 'Acme', website: 'acme.example', isArchived: false, references: [], createdAt: iso(T0), updatedAt: iso(T0) }, { id: 2, name: 'Globex', website: null, isArchived: true, references: [], createdAt: iso(T0), updatedAt: iso(T0) }];
  const roles = [{ id: 1, name: 'Developer', isArchived: false, defaultHourCost: 60, standardRate: 120, references: [], createdAt: iso(T0), updatedAt: iso(T0) }, { id: 2, name: 'Designer', isArchived: false, defaultHourCost: 55, standardRate: 110, references: [], createdAt: iso(T0), updatedAt: iso(T0) }];
  const page = (rows, q) => {
    let list = rows;
    const after = q.get('modifiedAfter');
    if (after) {
      if (!/^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}Z)?$/.test(after)) return { status: 400, json: { message: `modifiedAfter: invalid date ${after}` } };
      list = rows.filter((r) => r.updatedAt >= new Date(after).toISOString());
    }
    const limit = Math.min(Number(q.get('limit') || 50), 200);
    const start = q.get('cursor') ? Number(Buffer.from(q.get('cursor'), 'base64').toString()) : 0;
    const end = start + limit;
    return { json: { values: list.slice(start, end), nextCursor: end < list.length ? Buffer.from(String(end)).toString('base64') : null } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { message: 'Invalid API token' } };
    if (req.headers['accept-version'] !== '1.0.0') return { status: 400, json: { message: 'Missing accept-version header' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests' } };
    const lists = { '/people': people, '/projects': projects, '/assignments': assignments, '/clients': clients, '/roles': roles };
    if (lists[req.path]) return page(lists[req.path], req.query);
    return { status: 404, json: { message: 'Not found' } };
  };
  const advance = () => {
    addPerson(261, Date.now());
    assignments[1].minutesPerDay = 480;
    assignments[1].updatedAt = iso(Date.now());
  };
  return { key: KEY, handler, advance };
};

module.exports = { createRunnApi, ORIGIN };
