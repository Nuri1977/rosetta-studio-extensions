'use strict';
// Recorded Termii API for the tests, written by hand in the shape of the
// Termii API documentation (developers.termii.com); NOT captured from a real
// account. Every name in it is made up.
//
// The API key goes in the api_key parameter on api.ng.termii.com. The balance
// is one object, the message history (/api/sms/inbox) a plain list. Sender IDs
// answer { current_page, data, last_page }, phonebooks and their contacts
// { data, links, meta: { current_page, last_page } }, 15 a page. Times have no
// zone. A refused key answers 401 { message }.

const ORIGIN = 'https://api.ng.termii.com';
const KEY = 'TLtermii-key';
const ts = (m) => new Date(Date.UTC(2026, 4, 1) + m * 60000).toISOString().replace('T', ' ').slice(0, 19);

const createTermiiApi = () => {
  let calls = 0;
  const msgs = [];
  const add = (k) => msgs.unshift({ sender: 'Acme', receiver: `23480${String(k).padStart(8, '0')}`, message: `Your OTP is ${1000 + k}`, amount: 1, reroute: 0, status: 'Delivered', sms_type: 'plain', send_by: 'api', media_url: null, message_id: `30${k}`, notify_url: null, notify_id: null, created_at: ts(k * 5) });
  for (let k = 0; k < 60; k += 1) add(k);
  const senders = Array.from({ length: 17 }, (_, k) => ({ sender_id: `Acme${k}`, status: k % 4 ? 'approved' : 'pending', company: 'Acme Ltd', usecase: 'OTP for sign in', country: 'Nigeria', created_at: ts(k) }));
  const books = [{ id: 'pb1', name: 'Customers', description: null, total_number_of_contacts: 18, date_created: ts(0), last_updated: ts(9) }, { id: 'pb2', name: 'Staff', description: 'Office', total_number_of_contacts: 2, date_created: ts(1), last_updated: ts(2) }];
  const contacts = { pb1: Array.from({ length: 18 }, (_, k) => ({ id: 100 + k, pid: 1, phone_number: `234810000${String(k).padStart(4, '0')}`, email_address: null, message: null, company: null, first_name: `Ada${k}`, last_name: 'Obi', create_at: ts(k), updated_at: ts(k) })), pb2: [{ id: 200, pid: 2, phone_number: '2348100009999', email_address: 'ops@acme.example.ng', message: null, company: 'Acme', first_name: 'Tunde', last_name: 'Bello', create_at: ts(3), updated_at: ts(3) }, { id: 201, pid: 2, phone_number: '2348100009998', email_address: null, message: null, company: 'Acme', first_name: 'Ngozi', last_name: 'Eze', create_at: ts(4), updated_at: ts(4) }] };
  const paged = (all, req, laravel) => {
    const page = Number(req.query.get('page') || 1); const last = Math.max(1, Math.ceil(all.length / 15));
    const data = all.slice((page - 1) * 15, page * 15);
    return { json: laravel ? { current_page: page, data, last_page: last, per_page: 15, total: all.length } : { data, links: {}, meta: { current_page: page, last_page: last, per_page: 15, total: all.length } } };
  };
  const handler = (req) => {
    if (req.query.get('api_key') !== KEY) return { status: 401, json: { message: 'Invalid API key' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too Many Attempts.' } };
    if (req.path === '/api/get-balance') return { json: { user: 'Acme Ltd', balance: 5120.5, currency: 'NGN' } };
    if (req.path === '/api/sms/inbox') return { json: msgs };
    if (req.path === '/api/sender-id') return paged(senders, req, true);
    if (req.path === '/api/phonebooks') return paged(books, req);
    const m = req.path.match(/^\/api\/phonebooks\/(\w+)\/contacts$/);
    if (m && contacts[m[1]]) return paged(contacts[m[1]], req);
    return { status: 404, json: { message: 'Not found' } };
  };
  return { handler, advance: () => { for (let k = 60; k < 64; k += 1) add(k); } };
};

module.exports = { createTermiiApi, ORIGIN, KEY };
