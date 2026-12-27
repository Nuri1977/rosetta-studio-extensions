'use strict';
// Recorded Bugcrowd API for the tests, written by hand in the shape of
// Bugcrowd's API documentation (docs.bugcrowd.com/api); NOT captured from a
// real account. Every name in it is made up.
//
// Authorization: Token <username>:<password>, accept:
// application/vnd.bugcrowd+json and a Bugcrowd-Version header on
// https://api.bugcrowd.com. Lists answer JSON:API { data, links: { self,
// next } } and take page[limit] (100 at most) and page[offset]. Errors are
// { errors: [{ status, title, detail }] }; one 429 on the way.

const ORIGIN = 'https://api.bugcrowd.com';
const USER = 'recorded-user';
const KEY = 'recorded-pass';
const HOUR = 3600000;
const iso = (t) => new Date(t).toISOString();
const ref = (type, id) => ({ data: id ? { type, id } : null, links: { related: `/${type}s/${id}` } });

const createBugcrowdApi = () => {
  let calls = 0;
  const T0 = Date.now() - 2000 * HOUR;
  const organizations = [{ id: 'org-1', type: 'organization', attributes: { name: 'Acme' }, relationships: {} }];
  const programs = [{ id: 'prog-1', type: 'program', attributes: { code: 'acme-bbp', name: 'Acme bug bounty' }, relationships: { organization: ref('organization', 'org-1'), current_brief: ref('program_brief', 'brief-1') } }];
  const targets = [{ id: 'tgt-1', type: 'target', attributes: { name: 'app.acme.example', category: 'website', uri: 'https://app.acme.example' }, relationships: { organization: ref('organization', 'org-1') } }];
  const submissions = [];
  const addSubmission = (k) => submissions.push({ id: `sub-${k}`, type: 'submission', attributes: { title: `Finding ${k}`, state: k % 5 ? 'unresolved' : 'resolved', severity: (k % 5) + 1, vrt_id: 'server_security_misconfiguration', duplicate: k % 11 === 0, source: 'crowd', bug_url: 'https://app.acme.example/x', submitted_at: iso(T0 + k * HOUR), last_transitioned_to_resolved_at: k % 5 ? null : iso(T0 + (k + 10) * HOUR) }, relationships: { program: ref('program', 'prog-1'), target: ref('target', 'tgt-1'), assignee: ref('identity', null) } });
  for (let k = 1; k <= 230; k += 1) addSubmission(k);
  const page = (rows, q, path) => {
    const limit = Number(q.get('page[limit]') ?? 25);
    if (limit > 100) return { status: 400, json: { errors: [{ status: '400', title: 'Bad Request', detail: 'page[limit] must be at most 100' }] } };
    const offset = Number(q.get('page[offset]') || 0);
    const next = offset + limit < rows.length ? `${path}?page%5Blimit%5D=${limit}&page%5Boffset%5D=${offset + limit}` : undefined;
    return { json: { data: rows.slice(offset, offset + limit), links: { self: path, ...(next ? { next } : {}) } } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Token ${USER}:${KEY}`) return { status: 401, json: { errors: [{ status: '401', title: 'Unauthorized', detail: 'Bad credentials' }] } };
    if (req.headers.accept !== 'application/vnd.bugcrowd+json' || !req.headers['bugcrowd-version']) return { status: 406, json: { errors: [{ status: '406', title: 'Not Acceptable' }] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: [{ status: '429', title: 'Too Many Requests' }] } };
    const lists = { '/organizations': organizations, '/programs': programs, '/targets': targets, '/submissions': submissions };
    if (lists[req.path]) return page(lists[req.path], req.query, req.path);
    return { status: 404, json: { errors: [{ status: '404', title: 'Not Found' }] } };
  };
  return { user: USER, key: KEY, handler, advance: () => addSubmission(231) };
};

module.exports = { createBugcrowdApi, ORIGIN };
