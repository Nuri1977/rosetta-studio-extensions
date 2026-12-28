'use strict';
// Recorded Homerun API (v2) for the tests, written by hand in the shape of
// Homerun's API documentation (developers.homerun.co); NOT captured from a
// real account. Every name in it is made up.
//
// Bearer API key on api.homerun.co/v2. Lists take page and perPage (at most
// 100) and answer { data, meta: { current_page, last_page, per_page, total,
// ... } }. Errors are { message }; one 429 on the way.

const ORIGIN = 'https://api.homerun.co';
const KEY = 'hr_recorded_key';
const iso = (t) => new Date(t).toISOString();
const T0 = Date.UTC(2026, 0, 1);

const createHomerunApi = () => {
  let calls = 0;
  const vacancies = [1, 2, 3, 4].map((k) => ({ id: `v${k}`, title: `Role ${k}`, status: k === 4 ? 'draft' : 'public', type: 'full-time', location_type: k === 2 ? 'remote' : 'on-site', job_url: `https://acme.homerun.co/role-${k}`, application_form_url: `https://acme.homerun.co/role-${k}/apply`, total_candidate_count: 50, location: { name: 'Amsterdam' }, department: { name: k % 2 ? 'Engineering' : 'Sales' }, expires_at: null, created_at: iso(T0 + k * 1000) }));
  const apps = [];
  const add = (k) => apps.push({ id: `a${k}`, vacancy_id: `v${(k % 4) + 1}`, stage: { id: 's1', name: k % 3 ? 'Screening' : 'Interview' }, rating: (k % 5) + 0.5, total_votes: k % 3, sourced: k % 10 === 0, disqualified: k % 7 === 0, personal_info: { first_name: `Cand${k}`, last_name: 'Doe', email: `cand${k}@example.com` }, sources: [{ name: 'LinkedIn' }], homerun_url: `https://app.homerun.co/candidates/a${k}`, created_at: iso(T0 + k * 60000), hired_at: null, first_reply_at: null, retention_period_ends_at: iso(T0 + 365 * 86400000) });
  for (let k = 0; k < 205; k += 1) add(k);
  const page = (rows, q) => {
    const per = Math.min(Number(q.get('perPage') || 15), 100);
    const n = Number(q.get('page') || 1);
    const last = Math.max(1, Math.ceil(rows.length / per));
    return { json: { data: rows.slice((n - 1) * per, n * per), meta: { current_page: n, from: (n - 1) * per + 1, last_page: last, links: [], path: `${ORIGIN}/v2`, per_page: per, to: Math.min(n * per, rows.length), total: rows.length } } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { message: 'Unauthenticated.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too Many Attempts.' } };
    if (req.path === '/v2/vacancies') return page(vacancies, req.query);
    if (req.path === '/v2/job-applications') return page(apps, req.query);
    return { status: 404, json: { message: 'Not found.' } };
  };
  return { key: KEY, handler, advance: () => { add(205); apps[0].stage.name = 'Offer'; } };
};

module.exports = { createHomerunApi, ORIGIN };
