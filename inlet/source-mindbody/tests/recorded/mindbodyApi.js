'use strict';
// Recorded Mindbody Public API (v6) for the tests, written by hand in the
// shape of Mindbody's API reference (developers.mindbodyonline.com); NOT
// captured from a real site. Every name in it is made up.
//
// Api-Key and SiteId headers (and an optional staff token in Authorization)
// on api.mindbodyonline.com/public/v6. Lists take request.limit (at most 200)
// and request.offset and answer { PaginationResponse: { RequestedLimit,
// RequestedOffset, PageSize, TotalResults }, <Name>: [...] }; classes take
// request.startDateTime and request.endDateTime. Errors are { Error: {
// Message, Code } }; one 429 on the way.

const ORIGIN = 'https://api.mindbodyonline.com';
const KEY = 'mb_recorded_key';
const SITE = '-99';
const iso = (t) => new Date(t).toISOString().slice(0, 19);
const DAY = 86400000;

const createMindbodyApi = () => {
  let calls = 0;
  const now = Date.now();
  const data = {
    '/site/locations': ['Locations', [1, 2].map((k) => ({ Id: k, Name: `Studio ${k}`, BusinessId: 1, Address: `${k} High St`, City: 'Leeds', StateProvCode: '', PostalCode: 'LS1', Phone: '0113', Latitude: 53.8, Longitude: -1.5, HasClasses: true, Amenities: [{ Id: 1, Name: 'Showers' }] }))],
    '/site/programs': ['Programs', [1, 2, 3].map((k) => ({ Id: k, Name: ['Yoga', 'Pilates', 'Massage'][k - 1], ScheduleType: k === 3 ? 'Appointment' : 'Class', CancelOffset: 12, ContentFormats: ['InPerson'] }))],
    '/site/sessiontypes': ['SessionTypes', [1, 2].map((k) => ({ Id: k, Name: `Session ${k}`, Type: 'All', ProgramId: k, DefaultTimeLength: 60, NumDeducted: 1, Category: 'Fitness', CategoryId: 1, Active: true, OnlineDescription: '' }))],
    '/class/classdescriptions': ['ClassDescriptions', [1, 2].map((k) => ({ Id: k, Name: k === 1 ? 'Vinyasa' : 'Mat Pilates', Description: '<p>Flow</p>', Active: true, Category: 'Fitness', Level: { Id: 1, Name: 'All levels' }, Program: { Id: k, Name: 'Yoga' }, SessionType: { Id: k }, LastUpdated: iso(now - 500 * DAY) }))],
    '/staff/staff': ['StaffMembers', [1, 2, 3].map((k) => ({ Id: 100 + k, FirstName: `Teach${k}`, LastName: 'Smith', DisplayName: `Teach${k} S.`, Email: null, IsMale: k === 2, Bio: 'Teacher', ImageUrl: null, IndependentContractor: false, SortOrder: k, AlwaysAllowDoubleBooking: false }))],
  };
  const classes = [];
  const add = (k, at) => classes.push({ Id: 5000 + k, ClassScheduleId: 70 + (k % 5), ClassDescription: { Id: (k % 2) + 1, Name: k % 2 ? 'Mat Pilates' : 'Vinyasa' }, Location: { Id: (k % 2) + 1 }, Staff: { Id: 101 + (k % 3), DisplayName: `Teach${(k % 3) + 1} S.` }, StartDateTime: iso(at), EndDateTime: iso(at + 3600000), MaxCapacity: 20, WebCapacity: 15, TotalBooked: k % 20, TotalWaitlisted: 0, IsCanceled: k % 25 === 0, Substitute: false, Active: true, IsWaitlistAvailable: false, VirtualStreamLink: null, LastModifiedDateTime: iso(at - DAY) });
  // Three classes a day from 80 days back to 20 days ahead.
  for (let k = 0; k < 300; k += 1) add(k, now - 80 * DAY + Math.floor(k / 3) * DAY + (k % 3) * 3 * 3600000);
  const page = (name, rows, q) => {
    const limit = Math.min(Number(q.get('request.limit') || 100), 200);
    const off = Number(q.get('request.offset') || 0);
    const items = rows.slice(off, off + limit);
    return { json: { PaginationResponse: { RequestedLimit: limit, RequestedOffset: off, PageSize: items.length, TotalResults: rows.length }, [name]: items } };
  };
  const handler = (req) => {
    if (req.headers['api-key'] !== KEY || req.headers.siteid !== SITE) return { status: 401, json: { Error: { Message: 'Invalid API key or site', Code: 'DeniedAccess' } } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { Error: { Message: 'Too many requests', Code: 'TooManyRequests' } } };
    const p = req.path.replace('/public/v6', '');
    if (p === '/site/sites') return { json: { PaginationResponse: {}, Sites: [{ Id: -99, Name: 'Sandbox Yoga' }] } };
    if (p === '/class/classes') {
      const from = Date.parse(`${req.query.get('request.startDateTime')}`);
      const to = Date.parse(`${req.query.get('request.endDateTime')}`);
      return page('Classes', classes.filter((c) => Date.parse(`${c.StartDateTime}Z`) >= from && Date.parse(`${c.StartDateTime}Z`) < to), req.query);
    }
    if (data[p]) return page(data[p][0], data[p][1], req.query);
    return { status: 404, json: { Error: { Message: 'Not found', Code: 'NotFound' } } };
  };
  return { key: KEY, site: SITE, handler, advance: () => { add(300, now + 2 * DAY + 3600000); classes[4].IsCanceled = true; } };
};

module.exports = { createMindbodyApi, ORIGIN };
