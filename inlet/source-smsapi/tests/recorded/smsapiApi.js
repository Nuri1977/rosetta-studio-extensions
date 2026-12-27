'use strict';
// Recorded SMSAPI REST API for the tests, written by hand in the shape of the
// SMSAPI documentation (smsapi.com/docs) and its client libraries; NOT
// captured from a real account. Every name in it is made up.
//
// A bearer OAuth token on api.smsapi.com (or api.smsapi.pl). /contacts and
// /blacklist/phone_numbers take offset and limit; they and /contacts/groups
// answer { size, collection }. /profile is one object; /sms/sendernames and
// /subusers are plain lists. A refused token answers 401 { message, error }.

const ORIGIN = 'https://api.smsapi.pl';
const TOKEN = 'smsapi-recorded-token';

const createSmsapiApi = () => {
  let calls = 0;
  const contacts = Array.from({ length: 230 }, (_, k) => ({ id: `c${k}`, first_name: `Ola${k}`, last_name: 'Nowak', phone_number: `4850000${String(k).padStart(4, '0')}`, email: k % 4 ? null : `ola${k}@example.pl`, gender: 'female', birthday_date: k % 6 ? null : '1988-03-04', description: '', city: 'Krakow', source: 'import', date_created: '2026-05-01T10:00:00+02:00', date_updated: '2026-05-02T10:00:00+02:00', groups: [{ id: 'g1', name: 'Clients' }] }));
  const blacklist = Array.from({ length: 4 }, (_, k) => ({ id: `b${k}`, phone_number: `48600000${k}`, expire_at: k ? null : '2027-01-01T00:00:00+01:00', created_at: '2026-04-01T08:00:00+02:00' }));
  const coll = (all, req) => { const off = Number(req.query.get('offset') || 0); const lim = Number(req.query.get('limit') || 50); return { json: { size: all.length, collection: all.slice(off, off + lim) } }; };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { message: 'Authorization failed', error: 'authorization_failed', errors: [] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests', error: 'too_many_requests' } };
    if (req.path === '/profile') return { json: { name: 'Shop sp. z o.o.', email: 'admin@shop.example.pl', username: 'shop_admin', phone_number: '48500000000', payment_type: 'prepaid', user_type: 'native', points: 812.5 } };
    if (req.path === '/contacts') return coll(contacts, req);
    if (req.path === '/contacts/groups') return { json: { size: 2, collection: [{ id: 'g1', name: 'Clients', description: '', contacts_count: 230, idx: 'clients', created_by: 'shop_admin', date_created: '2026-01-01T00:00:00+01:00', date_updated: '2026-01-01T00:00:00+01:00', permissions: [] }, { id: 'g2', name: 'Staff', description: 'Team', contacts_count: 0, idx: null, created_by: 'shop_admin', date_created: '2026-01-02T00:00:00+01:00', date_updated: '2026-01-02T00:00:00+01:00', permissions: [] }] } };
    if (req.path === '/blacklist/phone_numbers') return coll(blacklist, req);
    if (req.path === '/sms/sendernames') return { json: [{ sender: 'SHOP', status: 'ACTIVE', is_default: true, created_at: '2026-01-05T09:00:00+01:00' }, { sender: 'SHOPINFO', status: 'INACTIVE', is_default: false, created_at: '2026-02-05T09:00:00+01:00' }] };
    if (req.path === '/subusers') return { json: [{ id: 'u1', username: 'shop_admin_ops', active: true, description: 'Operations', points: { from_account: 100, per_month: 50 } }] };
    return { status: 404, json: { message: 'Not found', error: 'not_found' } };
  };
  return { token: TOKEN, handler, advance: () => { contacts.push({ ...contacts[0], id: 'c999', phone_number: '48500009999' }); contacts[3].city = 'Gdansk'; } };
};

module.exports = { createSmsapiApi, ORIGIN };
