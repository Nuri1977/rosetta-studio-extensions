'use strict';
// Recorded Syncro (SyncroMSP) API for the tests, written by hand in the shape
// of its API reference (api-docs.syncromsp.com: customers, contacts, tickets,
// invoices, customer_assets); NOT captured from a real account. Every customer
// in it is made up.
//
// The token goes in api_key (or the Authorization header). Lists answer
// { <list>, meta: { total_pages, total_entries, per_page, page } }, paged with
// page; tickets and invoices take since_updated_at.

const ORIGIN = 'https://acme.syncromsp.com';
const TOKEN = 'T1a2b3recordedSyncroToken-acme';

const createSyncroApi = () => {
  let calls = 0;
  const customers = [{ id: 1001, business_name: 'Harbor Dental', firstname: 'Mia', lastname: 'Cole', fullname: 'Mia Cole', email: 'office@example.com', phone: '555-0100', mobile: null, address: '1 Pier Rd', city: 'Portland', state: 'ME', zip: '04101', disabled: false, no_email: false, created_at: '2026-06-01T10:00:00.000-04:00', updated_at: '2026-11-01T10:00:00.000-04:00' }, { id: 1002, business_name: null, firstname: 'Omar', lastname: 'Haddad', fullname: 'Omar Haddad', email: 'omar@example.com', phone: null, mobile: '555-0199', address: null, city: null, state: null, zip: null, disabled: false, no_email: true, created_at: '2026-08-01T10:00:00.000-04:00', updated_at: '2026-08-01T10:00:00.000-04:00' }];
  const contacts = [{ id: 51, customer_id: 1001, name: 'Front desk', email: 'desk@example.com', phone: '555-0101', mobile: null, title: 'Reception', created_at: '2026-06-02T10:00:00.000-04:00', updated_at: '2026-06-02T10:00:00.000-04:00' }];
  const ticket = (id, number, subject, status, upd) => ({ id, number, subject, created_at: '2026-12-01T09:00:00.000-05:00', updated_at: upd, customer_id: 1001, customer_business_then_name: 'Harbor Dental', due_date: '2026-12-10T17:00:00.000-05:00', resolved_at: null, status, problem_type: 'Network', priority: '2 Normal', user_id: 7, contact_id: 51, location_id: null });
  const tickets = [ticket(7001, 3101, 'Wi-Fi drops in exam room', 'In Progress', '2026-12-02T09:00:00.000-05:00'), ticket(7002, 3102, 'New printer setup', 'Resolved', '2026-12-04T09:00:00.000-05:00'), ticket(7003, 3103, 'Backup warning', 'New', '2026-12-06T09:00:00.000-05:00')];
  const invoices = [{ id: 8001, number: '2201', customer_id: 1001, customer_business_then_name: 'Harbor Dental', ticket_id: 7002, date: '2026-12-04', due_date: '2026-12-18', subtotal: '150.0', tax: '8.25', total: '158.25', is_paid: false, verified_paid: false, created_at: '2026-12-04T10:00:00.000-05:00', updated_at: '2026-12-04T10:00:00.000-05:00' }];
  const assets = [{ id: 601, name: 'HD-FRONT-PC', customer_id: 1001, asset_type: 'Syncro Device', asset_serial: 'SN-77AA', properties: { os: 'Windows 11 Pro', ram_gb: 16 }, created_at: '2026-06-03T10:00:00.000-04:00', updated_at: '2026-12-01T10:00:00.000-04:00' }];
  const list = (name, all, req) => {
    const per = 25;
    const page = Number(req.query.get('page') || 1);
    const total = Math.max(1, Math.ceil(all.length / per));
    return { json: { [name]: all.slice((page - 1) * per, page * per), meta: { total_pages: total, total_entries: all.length, per_page: per, page } } };
  };
  const since = (all, req) => { const s = req.query.get('since_updated_at'); return all.filter((r) => !s || Date.parse(r.updated_at) > Date.parse(s)); };
  const handler = (req) => {
    if (req.query.get('api_key') !== TOKEN) return { status: 401, json: { error: 'Unauthorized' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Too many requests' } };
    switch (req.path) {
      case '/api/v1/customers': return list('customers', customers, req);
      case '/api/v1/contacts': return list('contacts', contacts, req);
      case '/api/v1/tickets': return list('tickets', since(tickets, req), req);
      case '/api/v1/invoices': return list('invoices', since(invoices, req), req);
      case '/api/v1/customer_assets': return list('assets', assets, req);
      default: return { status: 404, json: { error: 'Not found' } };
    }
  };
  const advance = () => {
    tickets[0] = { ...tickets[0], status: 'Resolved', resolved_at: '2026-12-20T09:00:00.000-05:00', updated_at: '2026-12-20T09:00:00.000-05:00' };
    invoices[0] = { ...invoices[0], is_paid: true, verified_paid: true, updated_at: '2026-12-21T10:00:00.000-05:00' };
  };
  return { handler, token: TOKEN, advance };
};

module.exports = { createSyncroApi, ORIGIN };
