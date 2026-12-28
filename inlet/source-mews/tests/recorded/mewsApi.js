'use strict';
// Recorded Mews Connector API for the tests, written by hand in the shape of
// Mews's Connector API documentation (mews-systems.gitbook.io); NOT captured
// from a real property. Every name in it is made up.
//
// Every call is a POST with ClientToken, AccessToken and Client in the JSON
// body. getAll lists take Limitation { Count, Cursor } and an UpdatedUtc
// interval of at most three months, and answer { <List>, Cursor }. Errors are
// { Message }. One 429.

const ORIGIN = 'https://api.mews.com';
const CLIENT = 'mews_recorded_client';
const ACCESS = 'mews_recorded_access';
const DAY = 86400000;
const iso = (t) => new Date(t).toISOString();

const createMewsApi = () => {
  let calls = 0;
  const T0 = Date.now() - 300 * DAY;
  const reservations = [];
  const addR = (k, t) => reservations.push({ Id: `r-${String(k).padStart(4, '0')}`, ServiceId: 's-1', AccountId: `c-${k % 40}`, AccountType: 'Customer', BookerId: `c-${k % 40}`, Number: String(k), State: k % 9 ? 'Confirmed' : 'Canceled', Origin: 'Distributor', CommanderOrigin: 'Channel', CreatedUtc: iso(t), UpdatedUtc: iso(t), CancelledUtc: null, ScheduledStartUtc: iso(t + 20 * DAY), ScheduledEndUtc: iso(t + 22 * DAY), ActualStartUtc: null, ActualEndUtc: null, AssignedResourceId: 'res-1', RequestedResourceCategoryId: 'cat-1', RateId: 'rate-1', BusinessSegmentId: null, CompanyId: null, TravelAgencyId: null, PersonCounts: [{ AgeCategoryId: 'adult', Count: 2 }] });
  for (let k = 1; k <= 1300; k += 1) addR(k, T0 + k * 3600000);
  const customers = [];
  for (let k = 0; k < 40; k += 1) customers.push({ Id: `c-${k}`, Number: String(100 + k), FirstName: `Ana${k}`, LastName: 'Test', Email: `c${k}@example.com`, Phone: null, NationalityCode: 'MK', LanguageCode: 'mk-MK', CompanyId: null, Classifications: [], Options: ['SendMarketingEmails'], CreatedUtc: iso(T0 + k * DAY), UpdatedUtc: iso(T0 + k * DAY), ActivityState: 'Active' });
  const resources = [1, 2, 3].map((k) => ({ Id: `res-${k}`, EnterpriseId: 'e-1', IsActive: true, Name: `Room ${100 + k}`, ParentResourceId: null, State: 'Clean', Data: { Discriminator: 'Space', Value: { FloorNumber: '1' } }, CreatedUtc: iso(T0), UpdatedUtc: iso(T0) }));
  const list = (rows, body, key, interval) => {
    let r = rows;
    if (interval) {
      const s = new Date(interval.StartUtc).getTime(); const e = new Date(interval.EndUtc).getTime();
      if (e - s > 92 * DAY + 3600000) return { status: 400, json: { Message: 'Interval too long' } };
      r = rows.filter((x) => { const u = new Date(x.UpdatedUtc).getTime(); return u >= s && u <= e; });
    }
    r = [...r].sort((a, b) => (a.Id < b.Id ? -1 : 1));
    const count = Math.min(body.Limitation?.Count ?? 100, 1000);
    const from = body.Limitation?.Cursor ? r.findIndex((x) => x.Id === body.Limitation.Cursor) + 1 : 0;
    const out = r.slice(from, from + count);
    return { json: { [key]: out, Cursor: out.length ? out[out.length - 1].Id : null } };
  };
  const handler = (req) => {
    const b = req.body || {};
    if (req.method !== 'POST') return { status: 405, json: { Message: 'POST only' } };
    if (b.ClientToken !== CLIENT || b.AccessToken !== ACCESS || !b.Client) return { status: 401, json: { Message: 'Invalid AccessToken.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { Message: 'Too many requests.' } };
    const p = req.path.replace('/api/connector/v1', '');
    if (p === '/configuration/get') return { json: { NowUtc: iso(Date.now()), Enterprise: { Id: 'e-1', Name: 'Hotel Lake', TimeZoneIdentifier: 'Europe/Skopje' } } };
    if (p === '/reservations/getAll/2023-06-06') return list(reservations, b, 'Reservations', b.UpdatedUtc);
    if (p === '/customers/getAll') return list(customers, b, 'Customers', b.UpdatedUtc);
    if (p === '/resources/getAll') return list(resources, b, 'Resources');
    return { status: 404, json: { Message: 'Not found' } };
  };
  return { clientToken: CLIENT, accessToken: ACCESS, handler, advance: () => { reservations[0].State = 'Started'; reservations[0].UpdatedUtc = iso(Date.now() - 60000); addR(1301, Date.now() - 30000); } };
};

module.exports = { createMewsApi, ORIGIN };
