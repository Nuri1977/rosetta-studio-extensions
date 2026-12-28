'use strict';
// Recorded SMTP2GO answers for the tests, written by hand in the shape of
// SMTP2GO's API documentation (developers.smtp2go.com, API v3); NOT captured
// from a real account. Every name in it is made up.
//
// Every call is a POST with a JSON body and the X-Smtp2go-Api-Key header.
// Answers are { request_id, data }; activity/search pages with
// data.continue_token. Errors are { data: { error, error_code } }; one 429 on
// the way.

const ORIGIN = 'https://api.smtp2go.com';
const KEY = 'api-RECORDED0000000000000000000000';
const T0 = Date.UTC(2026, 0, 1);
const H = 3600000;
const iso = (t) => new Date(t).toISOString().replace('.000Z', 'Z');

const createSmtp2goApi = () => {
  let calls = 0;
  const events = [];
  for (let k = 1; k <= 2300; k += 1) events.push({ email_id: `1qx${k}-000AbC-${k % 7}`, event: ['processed', 'delivered', 'opened'][k % 3], date: iso(T0 - (2300 - k) * 600000), sender: 'news@shop.example', recipient: `buyer${k % 400}@mail.example`, subject: `Order ${k}`, username: 'shop-smtp', host: 'mx.mail.example', smtp_response: '250 OK', outbound_ip: '198.51.100.7' });
  const domains = [1, 2, 3].map((k) => ({ domain: { fulldomain: `mail${k}.shop.example`, dkim_selector: 's2gtest', dkim_verified: k !== 3, rpath_selector: 'em123', rpath_verified: k === 1 }, trackers: [{ fulldomain: `link.mail${k}.shop.example`, cname_verified: true }] }));
  const users = [{ username: 'shop-smtp', email_password: 'not-read', status: 'allowed', custom_ratelimit: false, custom_ratelimit_value: 0, custom_ratelimit_period: 'hour', feedback_enabled: true, description: 'Web shop' }, { username: 'crm-smtp', email_password: 'not-read', status: 'allowed', custom_ratelimit: true, custom_ratelimit_value: 500, custom_ratelimit_period: 'hour', feedback_enabled: false, description: 'CRM' }];
  const suppressions = [];
  for (let k = 1; k <= 37; k += 1) suppressions.push({ email_address: `gone${k}@mail.example`, block_type: k % 2 ? 'hardbounce' : 'unsubscribe', reason: 'recipient address rejected', timestamp: iso(T0 - k * H) });
  const ok = (data) => ({ json: { request_id: `req-${calls}`, data } });
  const handler = (req) => {
    if (req.method !== 'POST') return { status: 405, json: { data: { error: 'Method not allowed', error_code: 'E_ApiResponseCodes.METHOD_NOT_ALLOWED' } } };
    if (req.headers['x-smtp2go-api-key'] !== KEY) return { status: 401, json: { request_id: 'r0', data: { error: 'The API key is not valid', error_code: 'E_ApiResponseCodes.API_KEY_INVALID' } } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { data: { error: 'Rate limited', error_code: 'E_ApiResponseCodes.RATE_LIMITED' } } };
    const b = (req.body && typeof req.body === "object") ? req.body : {};
    if (req.path === '/v3/stats/email_cycle') return ok({ cycle_start: '2025-12-15T00:00:00Z', cycle_end: '2026-01-15T00:00:00Z', cycle_used: 2300, cycle_remaining: 7700, cycle_max: 10000 });
    if (req.path === '/v3/activity/search') {
      const from = Date.parse(b.start_date); const to = Date.parse(b.end_date);
      const rows = events.filter((e) => Date.parse(e.date) >= from && Date.parse(e.date) <= to);
      const at = Number(b.continue_token || 0); const n = Math.min(b.limit || 100, 1000);
      return ok({ events: rows.slice(at, at + n), count: rows.length, continue_token: at + n < rows.length ? String(at + n) : null });
    }
    if (req.path === '/v3/domain/view') return ok({ domains });
    if (req.path === '/v3/users/smtp/view') return ok({ results: users });
    if (req.path === '/v3/suppression/view') return ok({ suppressions });
    if (req.path === '/v3/stats/email_summary') return ok({ cycle_start: '2025-12-15T00:00:00Z', cycle_end: '2026-01-15T00:00:00Z', cycle_used: 2300, cycle_remaining: 7700, cycle_max: 10000, email_count: events.length, bounces: 12, bounce_percent: 0.52, spam_emails: 1, spam_percent: 0.04, unsubscribes: 9, unsubscribe_percent: 0.39, opens: 700, clicks: 120 });
    return { status: 404, json: { data: { error: 'Not found', error_code: 'E_ApiResponseCodes.ENDPOINT_NOT_FOUND' } } };
  };
  const advance = () => {
    events.push({ ...events[0], email_id: '1qxNEW-000AbC-1', event: 'delivered', date: iso(T0 + 2 * H) });
    suppressions.push({ email_address: 'late@mail.example', block_type: 'spam', reason: 'complaint', timestamp: iso(T0 + H) });
  };
  return { key: KEY, handler, advance };
};

module.exports = { createSmtp2goApi, ORIGIN };
