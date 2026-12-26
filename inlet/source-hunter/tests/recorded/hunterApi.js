'use strict';
// Recorded Hunter API v2 for the tests, written by hand in the shape of
// Hunter's API documentation (hunter.io/api-documentation/v2); NOT captured
// from a real account. Every name and address in it is made up.
//
// api_key query parameter. Lists are { data: { <name>: [...] }, meta } paged
// by limit and offset. Errors are { errors: [{ id, code, details }] }; one 429.

const ORIGIN = 'https://api.hunter.io';
const KEY = 'hunter_recorded';
const HOUR = 3600 * 1000;

const createHunterApi = () => {
  let calls = 0;
  const T0 = Date.now() - 20 * 24 * HOUR;
  const ts = (t) => new Date(t).toISOString().replace('T', ' ').replace(/\.\d+Z$/, ' UTC');
  const lead = (k) => ({ id: k, email: `lead${k}@example.com`, first_name: 'Lead', last_name: String(k), position: 'Buyer', company: `Company ${k % 7}`, company_industry: 'Retail', company_size: '11-50', confidence_score: 90, website: `company${k % 7}.example.com`, country_code: 'MK', linkedin_url: null, phone_number: null, twitter: null, source: 'Domain Search', sync_status: null, notes: null, sending_status: k % 5 ? null : 'clicked', last_activity_at: null, last_contacted_at: k % 5 ? null : ts(T0 + k * HOUR), verification: { date: ts(T0 + k * HOUR), status: k % 3 ? 'valid' : 'accept_all' }, leads_list: k > 140 ? null : { id: 1, name: 'Prospects', leads_count: 140 }, created_at: ts(T0 + k * HOUR) });
  const leads = Array.from({ length: 150 }, (_, k) => lead(k + 1));
  const lists = [{ id: 1, name: 'Prospects', leads_count: 140, created_at: ts(T0) }, { id: 2, name: 'Empty', leads_count: 0, created_at: ts(T0 + HOUR) }];
  const campaigns = [{ id: 31, name: 'Spring outreach', recipients_count: 2, editable: false, started: true, archived: false, paused: false, created_at: ts(T0) }, { id: 32, name: 'Draft', recipients_count: 0, editable: true, started: false, archived: false, paused: false, created_at: ts(T0 + HOUR) }];
  const recipient = (k) => ({ email: `lead${k}@example.com`, first_name: 'Lead', last_name: String(k), position: 'Buyer', company: `Company ${k % 7}`, website: null, sending_status: 'sent', lead_id: k });
  const recipients = { 31: [recipient(1), recipient(2)], 32: [] };
  const page = (name, all, req) => { const limit = Number(req.query.get('limit') || 20); const offset = Number(req.query.get('offset') || 0); return { json: { data: { [name]: all.slice(offset, offset + limit) }, meta: { count: Math.min(limit, all.length - offset), total: all.length, params: { limit, offset } } } }; };
  const handler = (req) => {
    if (req.query.get('api_key') !== KEY) return { status: 401, json: { errors: [{ id: 'authentication_failed', code: 401, details: 'No user found for the API key supplied' }] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: [{ id: 'too_many_requests', code: 429, details: 'You have reached the rate limit' }] } };
    if (req.path === '/v2/account') return { json: { data: { first_name: 'Sales', last_name: 'Team', email: 'sales@example.com', plan_name: 'Starter', requests: { searches: { used: 1, available: 500 } } } } };
    if (req.path === '/v2/leads') return page('leads', leads, req);
    if (req.path === '/v2/leads_lists') return page('leads_lists', lists, req);
    if (req.path === '/v2/campaigns') return page('campaigns', campaigns, req);
    const m = req.path.match(/^\/v2\/campaigns\/(\d+)\/recipients$/);
    if (m && recipients[m[1]]) return page('recipients', recipients[m[1]], req);
    return { status: 404, json: { errors: [{ id: 'not_found', code: 404, details: 'Not found' }] } };
  };
  return { handler, token: KEY, advance: () => recipients[32].push(recipient(9)) };
};

module.exports = { createHunterApi, ORIGIN };
