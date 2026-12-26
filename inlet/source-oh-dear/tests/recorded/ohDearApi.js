'use strict';
// Recorded Oh Dear API for the tests, written by hand in the shape of Oh
// Dear's API reference (ohdear.app/docs/api); NOT captured from a real team.
// Every name and address in it is made up.
//
// Bearer token. Lists answer { data, links, meta: { current_page, last_page } }
// and take page[number] and page[size]. Errors are { message }; one 429.

const ORIGIN = 'https://ohdear.app';
const AUTH = 'Bearer od_recorded_token';
const HOUR = 3600 * 1000;

const createOhDearApi = () => {
  let calls = 0;
  const T0 = Date.now() - 60 * 24 * HOUR;
  const ts = (t) => new Date(t).toISOString().replace('T', ' ').slice(0, 19);
  const TYPES = ['uptime', 'certificate_health', 'broken_links', 'performance'];
  const site = (k) => ({ id: 100 + k, url: `https://site${k}.example.com`, sort_url: `site${k}.example.com`, label: `Site ${k}`, team_id: 7, group_name: k % 2 ? 'clients' : null, uses_https: true, summarized_check_result: k % 10 ? 'succeeded' : 'failed', latest_run_date: ts(T0 + k * HOUR), created_at: ts(T0), updated_at: ts(T0 + k * HOUR), checks: TYPES.map((t, j) => ({ id: (100 + k) * 10 + j, type: t, label: t, enabled: !(k === 3 && t === 'performance'), latest_run_result: k % 10 || t !== 'uptime' ? 'succeeded' : 'failed', latest_run_ended_at: ts(T0 + k * HOUR), summary: 'Up' })) });
  const sites = Array.from({ length: 60 }, (_, k) => site(k));
  const broken = { 100: [{ crawled_url: 'https://site0.example.com/old', found_on_url: 'https://site0.example.com/', status_code: 404, link_text: 'Old page', internal: true }, { crawled_url: 'https://gone.example.org/', found_on_url: 'https://site0.example.com/about', status_code: 500, link_text: 'Partner', internal: false }] };
  const pages = [{ id: 1, title: 'Status', domain: null, slug: 'acme', full_url: 'https://ohdear.app/status-page/acme', timezone: 'UTC', summarized_status: 'up', team_id: 7, sites: [{ id: 100 }], created_at: ts(T0), updated_at: ts(T0) }];
  const page = (rows, q) => {
    const size = Number(q.get('page[size]') || 15);
    const p = Number(q.get('page[number]') || 1);
    return { json: { data: rows.slice((p - 1) * size, p * size), links: {}, meta: { current_page: p, last_page: Math.max(1, Math.ceil(rows.length / size)), per_page: size, total: rows.length } } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== AUTH) return { status: 401, json: { message: 'Unauthenticated.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too Many Attempts.' } };
    if (req.path === '/api/me') return { json: { id: 1, name: 'Robin Example', email: 'robin@example.com', teams: [{ id: 7, name: 'Acme' }] } };
    if (req.path === '/api/sites') return page(sites, req.query);
    if (req.path === '/api/status-pages') return page(pages, req.query);
    const m = req.path.match(/^\/api\/broken-links\/(\d+)$/);
    if (m) return { json: { data: broken[m[1]] || [] } };
    return { status: 404, json: { message: 'Not found.' } };
  };
  return { handler, advance: () => sites.push(site(60)) };
};

module.exports = { createOhDearApi, ORIGIN };
