'use strict';
// Recorded FreeScout API (API & Webhooks module) for the tests, written by
// hand in the shape of its documentation (api-docs.freescout.net); NOT
// captured from a real help desk. Every name and address in it is made up.
//
// X-FreeScout-API-Key header. Lists are { _embedded: { <name>: [] }, page:
// { size, totalElements, totalPages, number } }, paged with page and pageSize.

const ORIGIN = 'https://help.example.com';
const KEY = 'fs_recorded';
const HOUR = 3600 * 1000;

const createFreescoutApi = () => {
  let calls = 0;
  const T0 = Date.now() - 30 * 24 * HOUR;
  const iso = (t) => `${new Date(t).toISOString().slice(0, 19)}Z`;
  const mailboxes = [{ id: 1, name: 'Support', email: 'support@example.com', createdAt: iso(T0), updatedAt: iso(T0) }];
  const users = [{ id: 1, firstName: 'Ana', lastName: 'Petrova', email: 'ana@example.com', role: 'admin', alternateEmails: '', jobTitle: 'Lead', phone: '', timezone: 'Europe/Skopje', photoUrl: '', language: 'en', createdAt: iso(T0), updatedAt: iso(T0) }];
  const tags = [{ id: 1, name: 'billing', counter: 4, color: 2 }];
  const customer = (id, k) => ({ id, firstName: `First${id}`, lastName: 'Doe', company: 'Acme', jobTitle: null, photoType: 'gravatar', photoUrl: null, createdAt: iso(T0 + k * HOUR), updatedAt: iso(T0 + k * HOUR), notes: '', spamStatus: 'not_spam', _embedded: { emails: [{ id: id, value: `c${id}@example.com`, type: 'work' }], phones: [], social_profiles: [], websites: [], address: { city: 'Skopje', country: 'MK' } } });
  const customers = Array.from({ length: 70 }, (_, k) => customer(k + 1, k + 1));
  const conv = (id, k) => ({ id, number: 100 + id, threads: 2, type: 'email', folderId: 1, status: k % 4 ? 'active' : 'closed', state: 'published', priority: null, subject: `Question ${id}`, preview: 'Hello…', mailboxId: 1, assignee: k % 2 ? { id: 1, type: 'user', firstName: 'Ana', lastName: 'Petrova', email: 'ana@example.com' } : null, createdBy: { id: id, type: 'customer', email: `c${id}@example.com` }, createdAt: iso(T0 + k * HOUR), updatedAt: iso(T0 + (k + 1) * HOUR), closedBy: null, closedByUser: null, closedAt: null, userUpdatedAt: null, customerWaitingSince: { time: iso(T0 + k * HOUR), friendly: '1 day ago' }, source: { type: 'email', via: 'customer' }, cc: [], bcc: [], customer: { id, type: 'customer', firstName: `First${id}`, lastName: 'Doe', email: `c${id}@example.com` }, customFields: [], _embedded: { threads: [] } });
  const conversations = Array.from({ length: 120 }, (_, k) => conv(k + 1, k + 1));
  const page = (name, all, req) => {
    const size = Number(req.query.get('pageSize') || 50);
    const p = Number(req.query.get('page') || 1);
    return { json: { _embedded: { [name]: all.slice((p - 1) * size, p * size) }, page: { size, totalElements: all.length, totalPages: Math.max(1, Math.ceil(all.length / size)), number: p } } };
  };
  const changed = (all, req) => {
    const since = req.query.get('updatedSince');
    let out = since ? all.filter((r) => r.updatedAt >= since) : all;
    if (req.query.get('sortField') === 'updatedAt') out = [...out].sort((a, b) => a.updatedAt.localeCompare(b.updatedAt) * (req.query.get('sortOrder') === 'asc' ? 1 : -1));
    return out;
  };
  const handler = (req) => {
    if (req.headers['x-freescout-api-key'] !== KEY) return { status: 401, json: { message: 'Unauthorized' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too Many Attempts.' } };
    if (req.path === '/api/mailboxes') return page('mailboxes', mailboxes, req);
    if (req.path === '/api/users') return page('users', users, req);
    if (req.path === '/api/tags') return page('tags', tags, req);
    if (req.path === '/api/customers') return page('customers', changed(customers, req), req);
    if (req.path === '/api/conversations') return page('conversations', changed(conversations, req), req);
    return { status: 404, json: { message: 'Not found' } };
  };
  const advance = () => { conversations[9] = { ...conversations[9], status: 'closed', closedAt: iso(Date.now()), updatedAt: iso(Date.now()) }; customers.push({ ...customer(71, 0), updatedAt: iso(Date.now()) }); };
  return { handler, key: KEY, advance };
};

module.exports = { createFreescoutApi, ORIGIN };
