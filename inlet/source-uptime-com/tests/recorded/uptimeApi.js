'use strict';
// Recorded Uptime.com REST API for the tests, written by hand in the shape of
// Uptime.com's API documentation (uptime.com/api/v1); NOT captured from a real
// account. Every name and address in it is made up.
//
// Authorization: Token <token>. Lists are { count, next, previous, results },
// paged with page and page_size (250 at most). Errors are
// { messages: { detail, errors } }; one 429.

const ORIGIN = 'https://uptime.com';
const TOKEN = 'up_recorded';
const HOUR = 3600 * 1000;

const createUptimeApi = () => {
  let calls = 0;
  const T0 = Date.now() - 30 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString();
  const checks = [1, 2, 3].map((k) => ({ pk: k, url: `https://uptime.com/api/v1/checks/${k}/`, name: `Site ${k}`, check_type: k === 3 ? 'SSL_CERT' : 'HTTP', msp_address: `https://site${k}.example.com`, msp_interval: 5, msp_sensitivity: 2, msp_threshold: 30, is_paused: k === 2, state_is_up: k !== 1, state_changed_at: iso(T0 + k * HOUR), monitoring_service_type: 'HTTP', locations: ['US-East', 'Germany'], tags: ['prod'], contact_groups: ['Default'], created_at: iso(T0), modified_at: iso(T0) }));
  const alert = (k) => ({ pk: k, url: `https://uptime.com/api/v1/alerts/${k}/`, created_at: iso(T0 + k * 60000), check_pk: 1 + (k % 3), check_name: `Site ${1 + (k % 3)}`, check_type: 'HTTP', check_address: 'https://site.example.com', state: k % 2 ? 'DOWN' : 'UP', output: 'HTTP 503', location: 'Germany', ignored: false, resolved: k % 2 === 0 });
  const alerts = Array.from({ length: 260 }, (_, k) => alert(k + 1));
  const outages = [{ pk: 1, url: 'https://uptime.com/api/v1/outages/1/', created_at: iso(T0), resolved_at: iso(T0 + HOUR), duration_secs: 3600, check_pk: 1, check_name: 'Site 1', check_type: 'HTTP', check_address: 'https://site1.example.com', state_is_up: true, ignored: false, num_locations_down: 2, all_alerts: [{ pk: 1 }] }];
  const tags = [{ pk: 1, tag: 'prod', color_hex: '#ff0000' }];
  const contacts = [{ pk: 1, name: 'Default', email_list: ['not-read@example.com'], sms_list: [], phonecall_list: [] }];
  const page = (all, req) => {
    const p = Number(req.query.get('page') || 1);
    const size = Math.min(Number(req.query.get('page_size') || 50), 250);
    const next = new URLSearchParams(req.query);
    next.set('page', String(p + 1));
    return { json: { count: all.length, next: p * size < all.length ? `${ORIGIN}${req.path}?${next}` : null, previous: null, results: all.slice((p - 1) * size, p * size) } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Token ${TOKEN}`) return { status: 401, json: { messages: { detail: 'Invalid token.', errors: true } } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { messages: { detail: 'Request was throttled.', errors: true } } };
    const all = { '/api/v1/checks/': checks, '/api/v1/alerts/': alerts, '/api/v1/outages/': outages, '/api/v1/check-tags/': tags, '/api/v1/contacts/': contacts }[req.path];
    if (all) return page(all, req);
    return { status: 404, json: { messages: { detail: 'Not found.', errors: true } } };
  };
  const advance = () => { checks[0] = { ...checks[0], state_is_up: true, state_changed_at: iso(Date.now()) }; alerts.push({ ...alert(261), state: 'UP', created_at: iso(Date.now()) }); };
  return { handler, token: TOKEN, advance };
};

module.exports = { createUptimeApi, ORIGIN };
