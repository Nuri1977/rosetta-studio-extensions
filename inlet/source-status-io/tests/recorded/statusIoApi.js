'use strict';
// Recorded Status.io answers for the tests, written by hand in the shape of
// Status.io's API documentation (statusio.docs.apiary.io); NOT captured from a
// real status page. Every name in it is made up.
//
// The API ID and key go in the x-api-id and x-api-key headers. Answers are
// { status: { error, message }, result }; incident and maintenance lists are
// an object of lists, not paged. Errors keep the same shape; one 429 on the way.

const ORIGIN = 'https://api.status.io';
const ID = 'recorded-api-id';
const KEY = 'recorded-api-key';
const PAGE = '5a1b2c3d4e5f6a7b8c9d0e1f';
const T0 = Date.UTC(2026, 0, 1);
const H = 3600000;
const iso = (t) => new Date(t).toISOString();
const ok = (result) => ({ json: { status: { error: 'no', message: 'OK' }, result } });

const createStatusIoApi = () => {
  let calls = 0;
  const containers = [{ _id: 'c-eu', name: 'Europe' }, { _id: 'c-us', name: 'US' }];
  const components = [];
  for (let k = 1; k <= 9; k += 1) components.push({ _id: `comp${k}`, name: `Service ${k}`, containers });
  const incident = (k, open) => ({ _id: `inc${k}`, name: `Incident ${k}`, components: [{ _id: 'comp1', name: 'Service 1' }], containers: [containers[0]], current_status: open ? 300 : 100, current_state: open ? 100 : 300, datetime_open: iso(T0 - k * H * 5), datetime_closed: open ? null : iso(T0 - k * H * 5 + H), messages: [{ _id: `m${k}`, details: 'Looking into it', state: 100, status: 300, datetime: iso(T0 - k * H * 5) }] });
  const incidents = { active_incidents: [incident(1, true)], resolved_incidents: [] };
  for (let k = 2; k <= 40; k += 1) incidents.resolved_incidents.push(incident(k, false));
  const mnt = (k) => ({ _id: `mnt${k}`, name: `Upgrade ${k}`, components: [{ _id: 'comp2', name: 'Service 2' }], containers: [containers[1]], datetime_planned_start: iso(T0 + k * H * 24), datetime_planned_end: iso(T0 + k * H * 24 + 2 * H), datetime_open: null, datetime_closed: null, messages: [] });
  const maint = { active_maintenances: [], upcoming_maintenances: [mnt(1), mnt(2)], resolved_maintenances: [mnt(3), mnt(4), mnt(5)] };
  const handler = (req) => {
    if (req.headers['x-api-id'] !== ID || req.headers['x-api-key'] !== KEY) return { status: 401, json: { status: { error: 'yes', message: 'Unauthorized' } } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { status: { error: 'yes', message: 'Rate limit exceeded' } } };
    if (req.path === `/v2/component/list/${PAGE}`) return ok(components);
    if (req.path === `/v2/incident/list/${PAGE}`) return ok(incidents);
    if (req.path === `/v2/maintenance/list/${PAGE}`) return ok(maint);
    return { status: 404, json: { status: { error: 'yes', message: 'Not found' } } };
  };
  const advance = () => {
    const closed = incidents.active_incidents.shift();
    incidents.resolved_incidents.unshift({ ...closed, current_status: 100, current_state: 300, datetime_closed: iso(T0 + H) });
    incidents.active_incidents.push(incident(41, true));
    maint.active_maintenances.push(maint.upcoming_maintenances.shift());
  };
  return { id: ID, key: KEY, page: PAGE, handler, advance };
};

module.exports = { createStatusIoApi, ORIGIN };
