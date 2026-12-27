'use strict';
// Recorded LeadDyno answers for the tests, written by hand in the shape of
// LeadDyno's API documentation (app.theneo.io/leaddyno); NOT captured from a
// real account. Every name in it is made up.
//
// The private key goes in the key parameter. Lists are bare lists of up to
// 100 and page with page (from 1). Errors are { error }; one 429 on the way.

const ORIGIN = 'https://api.leaddyno.com';
const KEY = 'leaddyno_recorded_key';
const T0 = Date.UTC(2026, 3, 1);
const H = 3600000;
const iso = (t) => new Date(t).toISOString();

const createLeaddynoApi = () => {
  let calls = 0;
  const affiliates = [];
  for (let k = 1; k <= 140; k += 1) affiliates.push({ id: k, email: `partner${k}@co.example`, first_name: 'Rae', last_name: `P${k}`, status: k % 7 ? 'active' : 'pending', affiliate_code: `rae${k}`, affiliate_url: `https://co.example/?afmc=rae${k}`, paypal_email: null, pending_approval: k % 7 === 0, unsubscribed: false, affiliate_type: { id: 1, name: 'Default' }, created_at: iso(T0 + k * H), updated_at: iso(T0 + k * H) });
  const leads = [];
  for (let k = 1; k <= 90; k += 1) leads.push({ id: 300 + k, email: `lead${k}@mail.example`, crm_id: null, affiliate: { id: 1 + (k % 20), email: `partner${1 + (k % 20)}@co.example` }, url: 'https://co.example/pricing', referrer: 'https://blog.example/', campaign: k % 2 ? 'spring' : null, created_at: iso(T0 + k * 2 * H), updated_at: iso(T0 + k * 2 * H) });
  const purchase = (k) => ({ id: 800 + k, purchase_code: `ord-${k}`, purchase_amount: 49.5, plan_code: 'pro', note: null, cancelled: false, lead: { id: 300 + k, email: `lead${k}@mail.example` }, affiliate: { id: 1 + (k % 20), email: `partner${1 + (k % 20)}@co.example` }, created_at: iso(T0 + k * 3 * H), updated_at: iso(T0 + k * 3 * H) });
  const purchases = [];
  for (let k = 1; k <= 25; k += 1) purchases.push(purchase(k));
  const handler = (req) => {
    if (req.query.get('key') !== KEY) return { status: 401, json: { error: 'Invalid key' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Too many requests' } };
    const rows = { '/v1/affiliates': affiliates, '/v1/leads': leads, '/v1/purchases': purchases }[req.path];
    if (!rows) return { status: 404, json: { error: 'Not found' } };
    const n = Number(req.query.get('page') || 1);
    return { json: rows.slice((n - 1) * 100, n * 100) };
  };
  const advance = () => {
    purchases.push(purchase(26));
    purchases[0].cancelled = true;
  };
  return { key: KEY, handler, advance };
};

module.exports = { createLeaddynoApi, ORIGIN };
