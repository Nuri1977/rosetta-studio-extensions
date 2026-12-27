'use strict';
// Recorded Onfleet API for the tests, written by hand in the shape of Onfleet's
// API reference (docs.onfleet.com); NOT captured from a real account. Every
// name in it is made up.
//
// Basic sign-in with the API key as user name on https://onfleet.com/api/v2.
// /tasks/all takes from (ms) and lastId and answers { lastId, tasks } (64 a
// page here); workers, teams and hubs answer a plain list. Errors are
// { code, message: { error, message, cause } }; one 429 on the way.

const ORIGIN = 'https://onfleet.com';
const KEY = 'onfleetrecordedkey0000';
const DAY = 86400000;

const createOnfleetApi = () => {
  let calls = 0;
  const T0 = Date.UTC(2026, 0, 1);
  const tasks = [];
  const addTask = (k) => tasks.push({ id: `tk${String(k).padStart(22, '0')}`, shortId: `s${k}`, organization: 'org1', merchant: 'org1', executor: 'org1', creator: 'adm1', worker: k === 1 ? 'wk1' : null, state: k === 1 ? 3 : 0, pickupTask: false, notes: '', trackingURL: `https://onf.lt/s${k}`, completeAfter: null, completeBefore: T0 + (k + 1) * DAY, completionDetails: k === 1 ? { success: true, time: T0 + 2 * DAY, events: [] } : { success: false, time: null }, destination: { id: `dst${k}`, address: { number: '1', street: 'Market St', city: 'San Francisco', country: 'United States' }, location: [-122.4, 37.79] }, recipients: [{ id: 'rc1', name: 'Kim' }], dependencies: [], timeCreated: T0 + k * 3600000, timeLastModified: T0 + DAY + k * 3600000 });
  for (let k = 1; k <= 70; k += 1) addTask(k);
  const workers = [{ id: 'wk1', name: 'Ana Driver', phone: '+15555550123', onDuty: true, activeTask: null, accountStatus: 'ACCEPTED', capacity: 0, teams: ['tm1'], tasks: [], vehicle: { type: 'CAR', color: 'blue' }, timeCreated: T0, timeLastModified: T0 + DAY }];
  const teams = [{ id: 'tm1', name: 'Downtown', hub: 'hb1', workers: ['wk1'], managers: ['adm1'], enableSelfAssignment: false, timeCreated: T0, timeLastModified: T0 }];
  const hubs = [{ id: 'hb1', name: 'Warehouse', address: { street: 'Mission St', city: 'San Francisco' }, location: [-122.41, 37.77], teams: ['tm1'] }];
  const handler = (req) => {
    if (req.headers.authorization !== `Basic ${Buffer.from(`${KEY}:`).toString('base64')}`) return { status: 401, json: { code: 'InvalidCredentials', message: { error: 1102, message: 'The API key provided is invalid.', cause: null } } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { code: 'TooManyRequests', message: { error: 2300, message: 'Rate limit exceeded' } } };
    if (req.path === '/api/v2/organization') return { json: { id: 'org1', name: 'Recorded Deliveries', timezone: 'America/Los_Angeles' } };
    if (req.path === '/api/v2/tasks/all') {
      const from = Number(req.query.get('from'));
      const rows = tasks.filter((t) => t.timeCreated >= from);
      const after = req.query.get('lastId');
      const start = after ? rows.findIndex((t) => t.id === after) + 1 : 0;
      const slice = rows.slice(start, start + 64);
      return { json: start + 64 < rows.length ? { lastId: slice[slice.length - 1].id, tasks: slice } : { tasks: slice } };
    }
    if (req.path === '/api/v2/workers') return { json: workers };
    if (req.path === '/api/v2/teams') return { json: teams };
    if (req.path === '/api/v2/hubs') return { json: hubs };
    return { status: 404, json: { code: 'ResourceNotFound', message: { error: 1402, message: 'Not found' } } };
  };
  return { key: KEY, handler, advance: () => addTask(71) };
};

module.exports = { createOnfleetApi, ORIGIN };
