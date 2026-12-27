'use strict';
// Recorded OpenPhone (Quo) public API (v1) for the tests, written by hand in
// the shape of OpenPhone's API reference; NOT captured from a real workspace.
// Every name in it is made up.
//
// The API key goes as-is in the Authorization header. Lists answer { data,
// totalItems, nextPageToken } and take maxResults and pageToken;
// conversations take updatedAfter. Errors are { message, code }; one 429.

const ORIGIN = 'https://api.openphone.com';
const KEY = 'op_recorded_key';
const iso = (t) => new Date(t).toISOString();
const T0 = Date.UTC(2026, 0, 1);

const createOpenphoneApi = () => {
  let calls = 0;
  const numbers = [1, 2].map((k) => ({ id: `PN${k}`, number: `+1555000000${k}`, formattedNumber: `(555) 000-000${k}`, name: k === 1 ? 'Sales' : 'Support', symbol: '📞', groupId: `G${k}`, users: [{ id: 'US1', email: 'ana@acme.example' }], restrictions: {}, createdAt: iso(T0), updatedAt: iso(T0) }));
  const contacts = [];
  for (let k = 0; k < 120; k += 1) contacts.push({ id: `C${k}`, externalId: k % 2 ? `crm-${k}` : null, source: 'public-api', defaultFields: { firstName: `First${k}`, lastName: 'Lee', company: k % 3 ? 'Acme' : null, role: 'Buyer', emails: [{ name: 'work', value: `c${k}@example.com` }], phoneNumbers: [{ name: 'mobile', value: `+1555100${k}` }] }, customFields: [], createdByUserId: 'US1', createdAt: iso(T0 + k * 1000), updatedAt: iso(T0 + k * 1000) });
  const convs = [];
  const add = (k, at) => convs.push({ id: `CN${k}`, phoneNumberId: `PN${(k % 2) + 1}`, name: null, participants: [`+1555100${k}`], assignedTo: k % 3 ? 'US1' : null, lastActivityId: `AC${k}`, lastActivityAt: iso(at), mutedUntil: null, snoozedUntil: null, createdAt: iso(at), updatedAt: iso(at), deletedAt: null });
  for (let k = 0; k < 230; k += 1) add(k, T0 + k * 3600000);
  const page = (rows, q, max) => {
    const size = Math.min(Number(q.get('maxResults') || 10), max);
    const from = Number(q.get('pageToken') || 0);
    return { json: { data: rows.slice(from, from + size), totalItems: rows.length, nextPageToken: from + size < rows.length ? String(from + size) : null } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== KEY) return { status: 401, json: { message: 'Unauthorized', code: '0101' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests', code: '0429' } };
    if (req.path === '/v1/phone-numbers') return { json: { data: numbers } };
    if (req.path === '/v1/contacts') return page(contacts, req.query, 50);
    if (req.path === '/v1/conversations') {
      const after = Date.parse(req.query.get('updatedAfter') || 0);
      return page(convs.filter((c) => Date.parse(c.updatedAt) >= after), req.query, 100);
    }
    return { status: 404, json: { message: 'Not found', code: '0404' } };
  };
  return { key: KEY, handler, advance: () => { add(230, T0 + 300 * 3600000); convs[5].updatedAt = iso(T0 + 301 * 3600000); convs[5].assignedTo = 'US2'; } };
};

module.exports = { createOpenphoneApi, ORIGIN };
