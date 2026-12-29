'use strict';
// Recorded Messente API for the tests, written by hand in the shape of the
// Messente API documentation (messente.com/documentation); NOT captured from a
// real account. Every name in it is made up.
//
// Basic auth with the API username and password on api.messente.com/v1. The
// phonebook answers { groups } and { contacts }, also for one group. POST /statistics/reports takes { start_date, end_date } (days) and
// answers { reports: [{ country, sum_of_messages, total_price }] }. Errors
// answer { errors: [{ title, detail, code }] }.

const ORIGIN = 'https://api.messente.com';
const AUTH = `Basic ${Buffer.from('msnt-user:msnt-pass').toString('base64')}`;

const createMessenteApi = () => {
  let calls = 0;
  let extra = 0;
  const handler = (req) => {
    if (req.headers.authorization !== AUTH) return { status: 401, json: { errors: [{ title: 'Unauthorized', detail: 'Invalid credentials', code: '105' }] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: [{ title: 'Too many requests' }] } };
    if (req.path === '/v1/phonebook/groups') return { json: { groups: [{ id: '5792a02a-e5c2-422b-a0a0-0ae65d814663', name: 'Newsletter', createdOn: '2026-04-01T08:00:00.000000Z', contactsCount: 3 }] } };
    if (req.path === '/v1/phonebook/contacts') return { json: { contacts: Array.from({ length: 3 + extra }, (_, k) => ({ phoneNumber: `+37251000${String(k).padStart(3, '0')}`, email: `p${k}@example.ee`, firstName: `Mari${k}`, lastName: 'Tamm', company: 'Kohvik OU', title: null, custom: null, custom2: null, custom3: null, custom4: null, scheduledDeletionDate: k === 0 ? '2027-01-01' : null })) } };
    if (req.path === '/v1/phonebook/groups/5792a02a-e5c2-422b-a0a0-0ae65d814663/contacts') return { json: { contacts: [0, 1].map((k) => ({ phoneNumber: `+37251000${String(k).padStart(3, '0')}`, firstName: `Mari${k}`, lastName: 'Tamm' })) } };
    if (req.path === '/v1/statistics/reports' && req.method === 'POST') {
      const b = req.body || {};
      if (!/^\d{4}-\d\d-\d\d$/.test(b.start_date || '') || !/^\d{4}-\d\d-\d\d$/.test(b.end_date || '')) return { status: 400, json: { errors: [{ title: 'Invalid dates', detail: 'start_date and end_date are required' }] } };
      const d = Number(b.start_date.slice(8, 10));
      return { json: { reports: [{ country: 'EE', sum_of_messages: 10 + d, total_price: '0.65' }, { country: 'FI', sum_of_messages: d, total_price: '0.12' }] } };
    }
    return { status: 404, json: { errors: [{ title: 'Not found' }] } };
  };
  return { handler, advance: () => { extra = 2; } };
};

module.exports = { createMessenteApi, ORIGIN };
