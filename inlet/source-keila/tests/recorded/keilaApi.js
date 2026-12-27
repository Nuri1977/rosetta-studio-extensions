'use strict';
// Recorded Keila API (v1) for the tests, written by hand in the shape of
// Keila's API documentation (keila.io/docs/api); NOT captured from a real
// project. Every name in it is made up.
//
// Bearer project API key on <server>/api/v1. Answers are { data }; contacts
// take paginate[page] (from 0) and paginate[pageSize] and add
// meta { page, page_count, count }. Errors are { errors: [{ title }] }; one 429.

const ORIGIN = 'https://app.keila.io';
const KEY = 'keila_recorded_key';
const iso = (t) => new Date(t).toISOString();

const createKeilaApi = () => {
  let calls = 0;
  const T0 = Date.UTC(2026, 0, 1);
  const contacts = [];
  const add = (k) => contacts.push({ id: `c_${k + 1}`, email: `c${k}@acme.example`, first_name: `First${k}`, last_name: `Last${k}`, status: k % 9 ? 'active' : 'unsubscribed', external_id: null, data: k % 4 ? {} : { plan: 'pro' }, double_opt_in_at: null, inserted_at: iso(T0 + k * 60000), updated_at: iso(T0 + k * 60000) });
  for (let k = 0; k < 250; k += 1) add(k);
  const campaigns = [{ id: 'mc_1', subject: 'January news', settings: { type: 'markdown' }, segment_id: 'sgm_1', sender_id: 'ms_1', template_id: null, preview_text: 'Hello', scheduled_for: null, sent_at: iso(T0), data: {}, inserted_at: iso(T0), updated_at: iso(T0) }];
  const segments = [{ id: 'sgm_1', name: 'Pro', filter: { 'data.plan': 'pro' }, inserted_at: iso(T0), updated_at: iso(T0) }];
  const forms = [{ id: 'nfrm_1', name: 'Signup', sender_id: 'ms_1', template_id: null, settings: { captcha_required: true }, field_settings: [{ field: 'email', required: true }], inserted_at: iso(T0), updated_at: iso(T0) }];
  const senders = [{ id: 'ms_1', name: 'Newsletter', from_email: 'news@acme.example', from_name: 'Acme', reply_to_email: null, reply_to_name: null, inserted_at: iso(T0), updated_at: iso(T0) }];
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 403, json: { errors: [{ status: '403', title: 'Forbidden' }] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: [{ title: 'Too many requests' }] } };
    if (req.path === '/api/v1/contacts') {
      const size = Number(req.query.get('paginate[pageSize]') || 50);
      const p = Number(req.query.get('paginate[page]') || 0);
      return { json: { data: contacts.slice(p * size, (p + 1) * size), meta: { page: p, page_count: Math.ceil(contacts.length / size), count: contacts.length } } };
    }
    const rows = { '/api/v1/campaigns': campaigns, '/api/v1/segments': segments, '/api/v1/forms': forms, '/api/v1/senders': senders }[req.path];
    if (rows) return { json: { data: rows } };
    return { status: 404, json: { errors: [{ title: 'Not found' }] } };
  };
  return { key: KEY, handler, advance: () => { add(250); add(251); contacts[0].status = 'unsubscribed'; } };
};

module.exports = { createKeilaApi, ORIGIN };
