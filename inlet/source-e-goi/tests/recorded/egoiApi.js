'use strict';
// Recorded E-goi API for the tests, written by hand in the shape of E-goi's
// APIv3 documentation (developers.e-goi.com/api/v3); NOT captured from a real
// account. Every name in it is made up.
//
// An API key in the Apikey header on api.egoiapp.com. Lists answer
// { total_items, items } and take offset and limit (at most 1000): /lists,
// /lists/{id}/contacts (each contact as { base, extra }), /campaigns (with
// updated_min, "YYYY-MM-DD hh:mm:ss") and /tags. Times carry no zone. A
// refused key answers 401 { type, title, status, detail }.

const ORIGIN = 'https://api.egoiapp.com';
const KEY = 'egoi-recorded-key';
const ts = (m) => new Date(Date.UTC(2026, 5, 1) + m * 60000).toISOString().slice(0, 19).replace('T', ' ');

const createEgoiApi = () => {
  let calls = 0;
  const contact = (l, k) => ({ base: { contact_id: `c${l}x${k}`, status: k % 10 ? 'active' : 'unsubscribed', consent: 'any', email: `p${k}@example.com`, email_status: 'active', cellphone: k % 3 ? null : `351-91000${k}`, cellphone_status: k % 3 ? null : 'active', phone: null, first_name: `First${k}`, last_name: 'Silva', birth_date: k % 7 ? null : '1990-04-02', language: 'pt', created: ts(k), updated: ts(k + 5) }, extra: [{ field_id: 1, value: 'Lisbon' }] });
  const contacts = { 1: Array.from({ length: 230 }, (_, k) => contact(1, k)), 2: Array.from({ length: 15 }, (_, k) => contact(2, k)) };
  const campaigns = [];
  const addCampaign = (k) => campaigns.push({ id: 100 + k, campaign_hash: `h${k}`, list_id: 1 + (k % 2), internal_name: `Campaign ${k}`, title: `News ${k}`, channel: ['email', 'sms', 'push'][k % 3], status: 'sent', group_id: 1, created_by: 7, automation_id: null, processed_messages: 1000 + k, created: ts(k * 30), updated: ts(k * 30 + 10), start_date: ts(k * 30 + 60), end_date: null, schedule_date: null, thumbnail: null });
  for (let k = 0; k < 130; k += 1) addCampaign(k);
  const page = (all, req) => { const off = Number(req.query.get('offset') || 0); const lim = Math.min(Number(req.query.get('limit') || 10), 1000); return { json: { total_items: all.length, items: all.slice(off, off + lim) } }; };
  const handler = (req) => {
    if (req.headers.apikey !== KEY) return { status: 401, json: { type: 'about:blank', title: 'Unauthorized', status: 401, detail: 'Invalid or missing Apikey' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { title: 'Too Many Requests', status: 429, detail: 'Rate limit' } };
    if (req.path === '/lists') return page([{ list_id: 1, internal_name: 'Newsletter', public_name: 'Our news', status: 'active', created: ts(0), updated: ts(100) }, { list_id: 2, internal_name: 'Stores', public_name: 'Store offers', status: 'active', created: ts(10), updated: ts(20) }], req);
    const m = req.path.match(/^\/lists\/(\d+)\/contacts$/);
    if (m) return contacts[m[1]] ? page(contacts[m[1]], req) : { status: 404, json: { title: 'Not Found', status: 404, detail: 'List not found' } };
    if (req.path === '/campaigns') {
      const min = req.query.get('updated_min');
      if (min && !/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/.test(min)) return { status: 400, json: { title: 'Bad Request', status: 400, detail: 'updated_min is YYYY-MM-DD hh:mm:ss' } };
      return page(campaigns.filter((c) => !min || c.updated >= min), req);
    }
    if (req.path === '/tags') return page([{ tag_id: 1, name: 'VIP', color: '#ff0000' }, { tag_id: 2, name: 'Lead', color: '#00ff00' }, { tag_id: 3, name: 'Partner', color: '#0000ff' }], req);
    return { status: 404, json: { title: 'Not Found', status: 404, detail: 'Not found' } };
  };
  return { key: KEY, handler, advance: () => { addCampaign(130); addCampaign(131); campaigns[4].status = 'archived'; campaigns[4].updated = ts(9000); } };
};

module.exports = { createEgoiApi, ORIGIN };
