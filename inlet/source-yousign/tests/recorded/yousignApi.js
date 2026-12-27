'use strict';
// Recorded Yousign API v3 for the tests, written by hand in the shape of
// Yousign's API reference (developers.yousign.com: signature requests,
// contacts, users, workspaces, templates and cursor pagination); NOT captured
// from a real organization. Every request and person in it is made up.
//
// Bearer API key. Lists answer { meta: { next_cursor }, data }, paged with
// limit and after (the last answer's next_cursor, null on the last page).

const ORIGIN = 'https://api.yousign.app';
const SANDBOX = 'https://api-sandbox.yousign.app';
const KEY = 'yousignRecordedKey01';

const createYousignApi = () => {
  let calls = 0;
  const sr = (n, status, signers, day) => ({ id: `sr-${n}`, status, name: `Contract ${n}`, delivery_mode: 'email', created_at: `2026-12-${day}T09:00:00+00:00`, ordered_signers: false, ordered_approvers: false, reminder_settings: { interval_in_days: 7, max_occurrences: 3 }, timezone: 'Europe/Paris', email_custom_note: null, expiration_date: '2027-03-01', source: 'public_api', signers: signers.map((s, i) => ({ id: `signer-${n}-${i}`, status: s })), approvers: [], labels: [], documents: [{ id: `doc-${n}`, nature: 'signable_document' }], external_id: `crm-${n}`, branding_id: null, custom_experience_id: null, sender: { id: 'user-1', email: 'ana@example.com' }, decline_information: status === 'declined' ? { reason: 'Wrong amount', declined_at: `2026-12-${day}T12:00:00+00:00` } : null, workspace_id: 'ws-1', audit_trail_locale: 'en', signers_allowed_to_decline: true });
  const requests = [sr(1, 'done', ['signed', 'signed'], 20), sr(2, 'ongoing', ['signed', 'notified'], 21), sr(3, 'declined', ['declined'], 22)];
  const contacts = [{ id: 'contact-1', first_name: 'Lea', last_name: 'Martin', email: 'lea@example.org', phone_number: '+33600000000', company_name: 'Acme', job_title: 'CFO', locale: 'fr', created_at: '2026-10-01T08:00:00+00:00' }];
  const users = [{ id: 'user-1', first_name: 'Ana', last_name: 'Kovač', email: 'ana@example.com', role: 'owner', status: 'activated', is_active: true, locale: 'en', phone_number: null, workspaces: [{ id: 'ws-1', name: 'Main' }], created_at: '2026-01-05T08:00:00+00:00' }];
  const workspaces = [{ id: 'ws-1', name: 'Main', is_default: true, users: [{ id: 'user-1' }], created_at: '2026-01-05T08:00:00+00:00', updated_at: '2026-01-05T08:00:00+00:00' }];
  const templates = [{ id: 'tpl-1', name: 'NDA', description: 'Mutual NDA', sharing_mode: 'organization', workspace_id: 'ws-1', email_custom_note: null, documents: [{ id: 'tdoc-1' }], signers: [{ id: 'tsigner-1', label: 'Client' }], created_at: '2026-02-01T08:00:00+00:00', updated_at: '2026-06-01T08:00:00+00:00' }];
  const list = (items, req) => {
    const limit = Math.min(Number(req.query.get('limit') || 100), 2);
    const start = Number(req.query.get('after') || 0);
    const next = start + limit < items.length ? String(start + limit) : null;
    return { json: { meta: { next_cursor: next }, data: items.slice(start, start + limit) } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { type: 'about:blank', title: 'Unauthorized', detail: 'Invalid API key' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { title: 'Too Many Requests' } };
    const lists = { '/v3/signature_requests': requests, '/v3/contacts': contacts, '/v3/users': users, '/v3/workspaces': workspaces, '/v3/templates': templates };
    if (lists[req.path]) return list(lists[req.path], req);
    return { status: 404, json: { title: 'Not Found', detail: 'No route' } };
  };
  const advance = () => {
    requests[1] = sr(2, 'done', ['signed', 'signed'], 21);
    requests.push(sr(4, 'ongoing', ['notified'], 23));
  };
  return { handler, key: KEY, advance };
};

module.exports = { createYousignApi, ORIGIN, SANDBOX };
