'use strict';
// Recorded DocuSeal API for the tests, written by hand in the shape of
// DocuSeal's API documentation (docuseal.com/docs/api: templates, submissions
// and submitters); NOT captured from a real account. Every document and
// person in it is made up.
//
// X-Auth-Token header. Lists answer { data, pagination: { count, next, prev } },
// newest first, paged with limit and after (the last answer's next, an id).

const ORIGIN = 'https://docuseal.example.com';
const KEY = 'docusealRecordedKey01';

const createDocusealApi = () => {
  let calls = 0;
  const templates = [
    { id: 1, slug: 'tplNda01', name: 'NDA', preferences: {}, schema: [{ attachment_uuid: 'a1', name: 'nda.pdf' }], fields: [{ name: 'Signature', type: 'signature', required: true }], submitters: [{ name: 'Client', uuid: 's1' }], author_id: 7, archived_at: null, created_at: '2026-10-01T08:00:00.000Z', updated_at: '2026-11-01T08:00:00.000Z', source: 'native', folder_id: 3, folder_name: 'Legal', external_id: null, shared_link: false, author: { id: 7, first_name: 'Ana', last_name: 'Kovač', email: 'ana@example.com' }, documents: [{ id: 11, uuid: 'a1', url: 'https://docuseal.example.com/file/a1' }] },
    { id: 2, slug: 'tplOffer02', name: 'Offer letter', preferences: {}, schema: [], fields: [], submitters: [{ name: 'Candidate', uuid: 's2' }], author_id: 7, archived_at: null, created_at: '2026-11-15T08:00:00.000Z', updated_at: '2026-11-15T08:00:00.000Z', source: 'api', folder_id: 4, folder_name: 'HR', external_id: 'hr-offer', shared_link: true, author: { id: 7, email: 'ana@example.com' }, documents: [] },
  ];
  const submitter = (id, sub, email, status) => ({ id, submission_id: sub, uuid: `uuid-${id}`, email, slug: `sub${id}`, sent_at: '2026-12-20T09:00:00.000Z', opened_at: status === 'awaiting' ? null : '2026-12-20T10:00:00.000Z', completed_at: status === 'completed' ? '2026-12-20T11:00:00.000Z' : null, declined_at: null, created_at: '2026-12-20T09:00:00.000Z', updated_at: '2026-12-20T11:00:00.000Z', name: null, phone: null, external_id: null, status, role: 'Client', metadata: {}, preferences: {} });
  const submitters = [submitter(101, 51, 'lea@example.org', 'completed'), submitter(102, 52, 'tom@example.org', 'opened'), submitter(103, 53, 'kim@example.org', 'awaiting')];
  const submission = (id, status, tpl) => ({ id, name: null, source: 'invite', submitters_order: 'random', slug: `s${id}`, status, audit_log_url: status === 'completed' ? `https://docuseal.example.com/file/audit-${id}.pdf` : null, combined_document_url: null, expire_at: null, variables: {}, completed_at: status === 'completed' ? '2026-12-20T11:00:00.000Z' : null, created_at: '2026-12-20T09:00:00.000Z', updated_at: '2026-12-20T11:00:00.000Z', archived_at: null, submitters: submitters.filter((s) => s.submission_id === id).map((s) => ({ id: s.id, email: s.email, status: s.status })), template: { id: tpl, name: tpl === 1 ? 'NDA' : 'Offer letter', created_at: '2026-10-01T08:00:00.000Z', updated_at: '2026-11-01T08:00:00.000Z' }, created_by_user: { id: 7, email: 'ana@example.com' } });
  const submissions = [submission(51, 'completed', 1), submission(52, 'pending', 1), submission(53, 'pending', 2)];
  const list = (items, req) => {
    const limit = Math.min(Number(req.query.get('limit') || 10), 2);
    const after = req.query.get('after');
    const sorted = items.slice().sort((a, b) => b.id - a.id).filter((x) => !after || x.id < Number(after));
    const pageItems = sorted.slice(0, limit);
    const next = sorted.length > limit ? pageItems[pageItems.length - 1].id : null;
    return { json: { data: pageItems, pagination: { count: pageItems.length, next, prev: pageItems.length ? pageItems[0].id : null } } };
  };
  const handler = (req) => {
    if (req.headers['x-auth-token'] !== KEY) return { status: 401, json: { error: 'Not authenticated' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Too many requests' } };
    if (req.path === '/api/templates') return list(templates, req);
    if (req.path === '/api/submissions') return list(submissions, req);
    if (req.path === '/api/submitters') return list(submitters, req);
    return { status: 404, json: { error: 'Not found' } };
  };
  const advance = () => {
    submitters.push(submitter(104, 54, 'max@example.org', 'completed'));
    submissions.push(submission(54, 'completed', 2));
  };
  return { handler, key: KEY, advance };
};

module.exports = { createDocusealApi, ORIGIN };
