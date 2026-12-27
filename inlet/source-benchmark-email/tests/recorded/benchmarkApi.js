'use strict';
// Recorded Benchmark Email API for the tests, written by hand in the shape of
// Benchmark Email's API v3 documentation (developer.benchmarkemail.com); NOT
// captured from a real account. Every name in it is made up.
//
// The API key in the AuthToken header on clientapi.benchmarkemail.com.
// /Contact/ (lists), /Contact/{id}/ContactDetails and /Emails/ take
// PageNumber and PageSize and answer { Response: { Count, Data, Status } }.
// A refused key answers 401 { Response: { Status: -1, Errors: [{ Message }] } }.

const ORIGIN = 'https://clientapi.benchmarkemail.com';
const TOKEN = 'bme-recorded-token';
const when = (k) => `2026-04-${String(1 + (k % 28)).padStart(2, '0')} 09:${String(k % 60).padStart(2, '0')}:00`;

const createBenchmarkApi = () => {
  let calls = 0;
  const lists = [{ ID: '501', Name: 'Customers', ContactCount: 260, CreatedDate: when(0), ModifiedDate: when(5) }, { ID: '502', Name: 'Leads', ContactCount: 12, CreatedDate: when(1), ModifiedDate: when(2) }];
  const contact = (k) => ({ ID: String(9000 + k), Email: `c${k}@example.com`, FirstName: `Pat${k}`, LastName: 'Lee', MiddleName: '', EmailPerm: k % 15 ? '1' : '0', CreatedDate: when(k), ModifiedDate: when(k + 1), Fields: [{ Name: 'Company', Value: 'Acme' }] });
  const contacts = { 501: Array.from({ length: 260 }, (_, k) => contact(k)), 502: Array.from({ length: 12 }, (_, k) => contact(1000 + k)) };
  const emails = Array.from({ length: 7 }, (_, k) => ({ ID: String(700 + k), Name: `Spring ${k}`, Subject: `Hello ${k}`, FromName: 'Acme', FromEmail: 'news@acme.example', Status: k < 5 ? '1' : '0', StatusText: k < 5 ? 'Sent' : 'Draft', ToListName: 'Customers', EmailType: 'Regular', CreatedDate: when(k), ModifiedDate: when(k + 3), ScheduleDate: k < 5 ? when(k + 4) : '' }));
  const page = (all, req) => { const p = Number(req.query.get('PageNumber') || 1); const s = Number(req.query.get('PageSize') || 10); return { json: { Response: { Count: String(all.length), Data: all.slice((p - 1) * s, p * s), Status: 1 } } }; };
  const handler = (req) => {
    if (req.headers.authtoken !== TOKEN) return { status: 401, json: { Response: { Status: -1, Errors: [{ Message: 'Invalid AuthToken' }] } } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { Response: { Status: -1, Errors: [{ Message: 'Too many requests' }] } } };
    if (req.path === '/Contact/') return page(lists, req);
    const m = req.path.match(/^\/Contact\/(\d+)\/ContactDetails$/);
    if (m) return contacts[m[1]] ? page(contacts[m[1]], req) : { status: 404, json: { Response: { Status: -1, Errors: [{ Message: 'List not found' }] } } };
    if (req.path === '/Emails/') return page(emails, req);
    return { status: 404, json: { Response: { Status: -1, Errors: [{ Message: 'Not found' }] } } };
  };
  return { token: TOKEN, handler, advance: () => { contacts[502].push(contact(2000)); emails[5].StatusText = 'Sent'; } };
};

module.exports = { createBenchmarkApi, ORIGIN };
