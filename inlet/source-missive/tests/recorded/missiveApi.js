'use strict';
// Recorded Missive API for the tests, written by hand in the shape of
// Missive's REST API documentation (missiveapp.com/docs/developers); NOT
// captured from a real account. Every name in it is made up.
//
// Bearer API token on public.missiveapp.com/v1. /organizations,
// /contact_books and /contacts (contact_book required) take limit and offset;
// /conversations needs a mailbox (all=true here), takes limit (at most 50)
// and until (a last_activity_at, inclusive) and answers newest first;
// /responses answers all. Times are Unix seconds.

const ORIGIN = 'https://public.missiveapp.com';
const TOKEN = 'missive_recorded_token';
const T0 = 1767225600; // 2026-01-01
const P = '/v1';

const createMissiveApi = () => {
  let calls = 0;
  const convs = [];
  const add = (k) => convs.push({ id: `cv-${k}`, subject: `Order question ${k}`, latest_message_subject: `Re: Order question ${k}`, color: null, messages_count: 1 + (k % 6), attachments_count: k % 3, organization: { id: 'org-1', name: 'Acme' }, team: k % 2 ? { id: 'tm-1', name: 'Support' } : null, users: [{ id: 'u-1', name: 'Ana', unassigned: false, closed: k % 4 === 0, archived: false, trashed: false, junked: false, assigned: k % 5 === 0, flagged: false, snoozed: false }], assignees: k % 5 === 0 ? [{ id: 'u-1', name: 'Ana' }] : [], authors: [{ name: `Customer ${k}`, address: `c${k}@example.test` }], shared_labels: k % 7 === 0 ? [{ id: 'lb-1', name: 'VIP' }] : [], web_url: `https://mail.missiveapp.com/#inbox/conversations/cv-${k}`, app_url: `missive://mail.missiveapp.com/#inbox/conversations/cv-${k}`, created_at: T0 + k * 3600, last_activity_at: T0 + k * 3600 + 600 });
  for (let k = 0; k < 130; k += 1) add(k);
  const orgs = [{ id: 'org-1', name: 'Acme' }];
  const books = [{ id: 'cb-1', name: 'Customers', description: null, user: 'u-1', organization: 'org-1', share_with_organization: true, share_with_team: false, share_with_users: [] }, { id: 'cb-2', name: 'Suppliers', description: 'Vendors', user: 'u-1', organization: null, share_with_organization: false, share_with_team: false, share_with_users: ['u-2'] }];
  const contacts = { 'cb-1': [], 'cb-2': [] };
  const addC = (b, k) => contacts[b].push({ id: `ct-${b}-${k}`, contact_book: b, first_name: `First${k}`, last_name: `Last${k}`, middle_name: null, company: null, starred: k % 10 === 0, deleted: false, infos: [{ kind: 'email', label: 'work', value: `p${k}@example.test` }], memberships: [], modified_at: T0 + k * 60 });
  for (let k = 0; k < 230; k += 1) addC('cb-1', k);
  for (let k = 0; k < 4; k += 1) addC('cb-2', k);
  const responses = [{ id: 'rs-1', title: 'Shipping times', subject: 'Shipping', body: '<p>Orders ship in 2 days.</p>', organization: 'org-1', user: null, share_with_team: false, shared_labels: [], attachments: [], modified_at: T0 }];
  const off = (req, all, key, max = 200) => { const limit = Math.min(Number(req.query.get('limit') || 50), max); const o = Number(req.query.get('offset') || 0); return { json: { [key]: all.slice(o, o + limit) } }; };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { error: 'Invalid token' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Rate limit exceeded' } };
    if (req.path === `${P}/organizations`) return off(req, orgs, 'organizations');
    if (req.path === `${P}/contact_books`) return off(req, books, 'contact_books');
    if (req.path === `${P}/responses`) return { json: { responses } };
    if (req.path === `${P}/contacts`) {
      const b = contacts[req.query.get('contact_book')];
      if (!b) return { status: 400, json: { error: 'contact_book is required' } };
      return off(req, [...b].sort((x, y) => y.modified_at - x.modified_at), 'contacts');
    }
    if (req.path !== `${P}/conversations`) return { status: 404, json: { error: 'Not found' } };
    if (req.query.get('all') !== 'true') return { status: 400, json: { error: 'You need to paginate at least one mailbox.' } };
    const until = Number(req.query.get('until') || Infinity);
    const limit = Math.min(Number(req.query.get('limit') || 25), 50);
    const rows = convs.filter((c) => c.last_activity_at <= until).sort((a, b) => b.last_activity_at - a.last_activity_at);
    return { json: { conversations: rows.slice(0, limit) } };
  };
  return { token: TOKEN, handler, advance: () => { add(130); convs[3].messages_count = 9; convs[3].last_activity_at = T0 + 999 * 3600; } };
};

module.exports = { createMissiveApi, ORIGIN };
