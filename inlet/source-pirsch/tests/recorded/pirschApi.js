'use strict';
// Recorded Pirsch Analytics API for the tests, written by hand in the shape
// of the Pirsch API documentation (docs.pirsch.io/api-sdks/api); NOT captured
// from a real account. Every name in it is made up.
//
// Bearer access key (pa_...). Statistics take ?id (the domain), ?from and
// ?to (YYYY-MM-DD) and answer a JSON array; daily visitor figures add
// ?scale=day. Errors are { validation, error: [text] }; one 429.

const ORIGIN = 'https://api.pirsch.io';
const KEY = 'pa_recorded';
const DAY = 86400 * 1000;

const createPirschApi = () => {
  let calls = 0;
  const today = new Date(new Date().toISOString().slice(0, 10)).getTime();
  const ymd = (t) => new Date(t).toISOString().slice(0, 10);
  const domains = [
    { id: 'dom-1', user_id: 'u1', organization_id: null, hostname: 'example.com', subdomain: 'example', identification_code: 'not-read', public: false, display_name: 'Example', timezone: 'Europe/Skopje', def_time: '2025-01-01T00:00:00Z', mod_time: '2026-01-01T00:00:00Z' },
    { id: 'dom-2', user_id: 'u1', organization_id: 'org-1', hostname: 'blog.example.com', subdomain: 'blog', identification_code: 'not-read', public: true, display_name: '', timezone: 'UTC', def_time: '2025-06-01T00:00:00Z', mod_time: '2025-06-01T00:00:00Z' },
  ];
  // Visitor figures for the last 400 days; today's grow between syncs.
  const visits = { 'dom-1': new Map(), 'dom-2': new Map() };
  for (let d = 400; d >= 0; d -= 1) {
    visits['dom-1'].set(ymd(today - d * DAY), 100 + (d % 7));
    if (d < 20) visits['dom-2'].set(ymd(today - d * DAY), 10);
  }
  const visitorDays = (id, from, to) => [...visits[id]].filter(([day]) => day >= from && day <= to).map(([day, v]) => ({ day: `${day}T00:00:00Z`, visitors: v, views: v * 2, sessions: v + 5, bounces: Math.floor(v / 2), bounce_rate: 0.5 }));
  const top = {
    page: (id) => [{ path: '/', title: 'Home', visitors: id === 'dom-1' ? 900 : 50, views: 1500, sessions: 1000, bounces: 400, relative_visitors: 0.6, relative_views: 0.55, bounce_rate: 0.4, average_time_spent_seconds: 42 }, { path: '/pricing', title: 'Pricing', visitors: 300, views: 320, sessions: 310, bounces: 90, relative_visitors: 0.2, relative_views: 0.12, bounce_rate: 0.29, average_time_spent_seconds: 75 }],
    referrer: () => [{ referrer: '', referrer_name: '', referrer_icon: '', visitors: 500, sessions: 520, relative_visitors: 0.5, bounces: 200, bounce_rate: 0.38 }, { referrer: 'https://news.example.org/', referrer_name: 'news.example.org', referrer_icon: '', visitors: 120, sessions: 125, relative_visitors: 0.12, bounces: 30, bounce_rate: 0.24 }],
    country: () => [{ country_code: 'mk', visitors: 700, relative_visitors: 0.7 }, { country_code: 'de', visitors: 300, relative_visitors: 0.3 }],
    browser: () => [{ browser: 'Firefox', visitors: 400, relative_visitors: 0.4 }],
    os: () => [{ os: 'Linux', visitors: 250, relative_visitors: 0.25 }],
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { validation: null, error: ['unauthorized'] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { validation: null, error: ['too many requests'] } };
    const p = req.path.replace('/api/v1', '');
    if (p === '/domain') return { json: domains };
    const m = p.match(/^\/statistics\/(\w+)$/);
    const id = req.query.get('id');
    const from = req.query.get('from');
    const to = req.query.get('to');
    if (m && (!visits[id] || !/^\d{4}-\d\d-\d\d$/.test(from || '') || !/^\d{4}-\d\d-\d\d$/.test(to || ''))) return { status: 400, json: { validation: { id: 'required' }, error: [] } };
    if (m && m[1] === 'visitor') return req.query.get('scale') === 'day' ? { json: visitorDays(id, from, to) } : { status: 400, json: { validation: { scale: 'invalid' }, error: [] } };
    if (m && top[m[1]]) return { json: top[m[1]](id) };
    return { status: 404, json: { validation: null, error: ['not found'] } };
  };
  const advance = () => {
    visits['dom-1'].set(ymd(today), 999);
  };
  return { handler, key: KEY, advance };
};

module.exports = { createPirschApi, ORIGIN };
