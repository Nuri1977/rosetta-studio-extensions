'use strict';
// Recorded Unisender API for the tests, written by hand in the shape of the
// Unisender API documentation (unisender.com/en/support/api); NOT captured
// from a real account. Every name in it is made up.
//
// GET api.unisender.com/en/api/<method>?format=json&api_key=... for
// getLists, getCampaigns (from, limit, offset), getMessages (date_from,
// limit, offset), getFields and getTags. Every answer is { result }; an error
// is a normal 200 answer { error, code }. Times are "YYYY-MM-DD hh:mm:ss".

const ORIGIN = 'https://api.unisender.com';
const KEY = 'us-recorded-key';
const ts = (h) => new Date(Date.UTC(2026, 2, 1) + h * 3600000).toISOString().slice(0, 19).replace('T', ' ');

const createUnisenderApi = () => {
  let calls = 0;
  const campaigns = Array.from({ length: 1150 }, (_, k) => ({ id: 50000 + k, start_time: ts(k), status: k % 40 ? 'completed' : 'canceled', message_id: 70000 + (k % 30), list_id: 1 + (k % 2), subject: `Offer ${k}`, sender_name: 'Shop', sender_email: 'shop@example.ru', stats_url: `https://example.invalid/s/${k}` }));
  const messages = Array.from({ length: 30 }, (_, k) => ({ id: 70000 + k, list_id: 1, segment_id: null, subject: `Letter ${k}`, sender_name: 'Shop', sender_email: 'shop@example.ru', service_type: k % 5 ? 'email' : 'sms', lang_code: 'en', message_format: 'block', active_version_id: k, created: ts(k * 10), updated: ts(k * 10 + 1) }));
  const fixed = { getLists: [{ id: 1, title: 'Customers' }, { id: 2, title: 'Subscribers' }], getFields: [{ id: 1, name: 'Name', type: 'string', is_visible: 1, view_pos: 1 }, { id: 2, name: 'City', type: 'string', is_visible: 0, view_pos: 2 }], getTags: [{ id: 3, name: 'vip' }] };
  const handler = (req) => {
    if (req.query.get('format') !== 'json') return { status: 400, body: 'format=json missing' };
    if (req.query.get('api_key') !== KEY) return { json: { error: 'AK100310-02: Invalid API key', code: 'invalid_api_key' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Too many requests', code: 'too_many_requests' } };
    const m = req.path.replace('/en/api/', '');
    if (fixed[m]) return { json: { result: fixed[m] } };
    const off = Number(req.query.get('offset') || 0); const lim = Number(req.query.get('limit') || 100);
    const from = req.query.get(m === 'getCampaigns' ? 'from' : 'date_from');
    if (from && !/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/.test(from)) return { json: { error: 'Invalid date', code: 'invalid_arg' } };
    if (m === 'getCampaigns') return { json: { result: campaigns.filter((c) => !from || c.start_time >= from).slice(off, off + lim) } };
    if (m === 'getMessages') return { json: { result: messages.filter((c) => !from || c.created >= from).slice(off, off + lim) } };
    return { json: { error: 'Unknown method', code: 'unknown_method' } };
  };
  return { key: KEY, handler, advance: () => { campaigns.push({ ...campaigns[0], id: 60000, start_time: ts(2000) }); campaigns[100].status = 'canceled'; } };
};

module.exports = { createUnisenderApi, ORIGIN };
