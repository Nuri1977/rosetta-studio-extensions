'use strict';
// Recorded ClickSend REST API v3 for the tests, written by hand in the shape of
// ClickSend's API documentation (developers.clicksend.com); NOT captured from
// a real account. Every name and number in it is made up.
//
// Basic auth (username and API key). Answers are { http_code, response_code,
// response_msg, data } and lists sit in data.data, with current_page and
// last_page; they take page and limit. SMS history takes date_from (Unix
// seconds). One 429.

const ORIGIN = 'https://rest.clicksend.com';
const USER = 'recorded';
const KEY = 'CS-RECORDED-KEY';

const createClicksendApi = () => {
  let calls = 0;
  const T0 = Math.floor(Date.now() / 1000) - 10 * 86400;
  const sms = (k) => ({ direction: 'out', date: T0 + k * 60, to: `+1555000${String(k).padStart(4, '0')}`, body: `Reminder ${k}`, from: 'Example', schedule: 0, message_id: `M-${k}`, message_parts: '1.00', message_price: '0.0770', from_email: null, list_id: k < 5 ? 1 : null, custom_string: '', contact_id: null, user_id: 7, subaccount_id: 8, country: 'US', carrier: 'Carrier', status: k % 20 === 0 ? 'Failed' : 'Delivered', status_code: k % 20 === 0 ? '301' : '201', status_text: k % 20 === 0 ? 'Failed' : 'Delivered' });
  const history = Array.from({ length: 140 }, (_, k) => sms(k));
  const inbound = [{ timestamp: String(T0 + 3600), from: '+15550000001', body: 'Yes', original_body: 'Reminder 1', original_message_id: 'M-1', to: '+15559990000', custom_string: '', message_id: 'IN-1', user_id: 7 }];
  const lists = [{ list_id: 1, list_name: 'Customers', list_email_id: 'abc', _contacts_count: 2 }, { list_id: 2, list_name: 'Staff', list_email_id: 'def', _contacts_count: 0 }];
  const contacts = { 1: [1, 2].map((k) => ({ contact_id: 50 + k, list_id: 1, phone_number: `+1555000000${k}`, fax_number: '', first_name: 'Pat', last_name: `${k}`, address_line_1: '', address_line_2: '', address_city: 'Springfield', address_state: '', address_postal_code: '', address_country: 'US', organization_name: 'Example', custom_1: k === 1 ? 'vip' : '', custom_2: '', custom_3: '', custom_4: '', email: `pat${k}@example.com`, date_added: String(T0), date_updated: String(T0 + 60) })), 2: [] };
  const wrap = (all, q) => { const limit = Number(q.get('limit') || 15); const page = Number(q.get('page') || 1); const last = Math.max(1, Math.ceil(all.length / limit)); return { http_code: 200, response_code: 'SUCCESS', response_msg: 'Here are your results.', data: { total: all.length, per_page: limit, current_page: page, last_page: last, next_page_url: page < last ? `/?page=${page + 1}` : null, prev_page_url: null, from: (page - 1) * limit + 1, to: Math.min(all.length, page * limit), data: all.slice((page - 1) * limit, page * limit) } }; };
  const handler = (req) => {
    if (req.headers.authorization !== `Basic ${Buffer.from(`${USER}:${KEY}`).toString('base64')}`) return { status: 401, json: { http_code: 401, response_code: 'UNAUTHORIZED', response_msg: 'Invalid username or API key.', data: null } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { http_code: 429, response_code: 'TOO_MANY_REQUESTS', response_msg: 'Too many requests.', data: null } };
    if (req.path === '/v3/account') return { json: { http_code: 200, response_code: 'SUCCESS', response_msg: 'Here are your results.', data: { user_id: 7, username: USER, user_email: 'owner@example.com', balance: '12.50' } } };
    if (req.path === '/v3/sms/history') { const from = Number(req.query.get('date_from') || 0); return { json: wrap(history.filter((s) => s.date >= from), req.query) }; }
    if (req.path === '/v3/sms/inbound') return { json: wrap(inbound, req.query) };
    if (req.path === '/v3/lists') return { json: wrap(lists, req.query) };
    const m = req.path.match(/^\/v3\/lists\/(\d+)\/contacts$/);
    if (m) return { json: wrap(contacts[m[1]] || [], req.query) };
    return { status: 404, json: { http_code: 404, response_code: 'NOT_FOUND', response_msg: 'Not found.', data: null } };
  };
  return { handler, user: USER, key: KEY, advance: () => history.push(sms(200), sms(201)) };
};

module.exports = { createClicksendApi, ORIGIN };
