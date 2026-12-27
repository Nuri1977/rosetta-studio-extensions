'use strict';
// Recorded Quaderno API for the tests, written by hand in the shape of its API
// reference (developers.quaderno.io: contacts, invoices, credits, items); NOT
// captured from a real account. Every customer in it is made up.
//
// HTTP basic sign-in with the private key as the user name. Lists answer a
// plain JSON list, newest first, paged with limit and created_before (the id
// of the last record read); X-Pages-HasMore says whether more follow.

const ORIGIN = 'https://acme.quadernoapp.com';
const KEY = 'sk_test_recordedQuadernoKey';

const createQuadernoApi = () => {
  let calls = 0;
  const contact = (id, name) => ({ id, full_name: name });
  const contacts = [{ id: 12, kind: 'company', first_name: 'Nordic Beans AB', last_name: null, full_name: 'Nordic Beans AB', email: 'billing@example.com', phone_1: null, street_line_1: 'Storgatan 1', city: 'Stockholm', postal_code: '111 22', region: null, country: 'SE', tax_id: 'SE556000000001', language: 'EN', processor: 'stripe', processor_id: 'cus_1', created_at: 1764583200 }, { id: 11, kind: 'person', first_name: 'Lea', last_name: 'Martin', full_name: 'Lea Martin', email: 'lea@example.com', phone_1: '+33 6 00 00 00 00', street_line_1: null, city: 'Lyon', postal_code: '69001', region: null, country: 'FR', tax_id: null, language: 'FR', processor: null, processor_id: null, created_at: 1764496800 }];
  const doc = (id, number, state, total, c) => ({ id, number, issue_date: '2026-12-02', state, currency: 'EUR', subtotal_cents: Math.round(total / 1.2), total_cents: total, contact: c, country: 'FR', tax_id: null, payment_method: 'credit_card', processor: 'stripe', processor_id: `ch_${id}`, permalink: `https://acme.quadernoapp.com/invoice/${id}`, created_at: 1764669600, due_date: '2026-12-16', po_number: null });
  const invoices = [doc(803, '0003', 'outstanding', 12000, contact(12, 'Nordic Beans AB')), doc(802, '0002', 'paid', 6000, contact(11, 'Lea Martin')), doc(801, '0001', 'paid', 2400, contact(11, 'Lea Martin'))];
  const credits = [{ ...doc(901, 'CN0001', 'refunded', 2400, contact(11, 'Lea Martin')), due_date: undefined }];
  const items = [{ id: 41, code: 'PRO-M', name: 'Pro plan (monthly)', unit_cost: '50.0', kind: 'subscription', tax_class: 'eservice', stock: null, created_at: 1762000000 }];
  const list = (all, req) => {
    const limit = Math.min(Number(req.query.get('limit') || 25), 100);
    const before = req.query.get('created_before');
    const rest = before ? all.filter((r) => r.id < Number(before)) : all;
    const page = rest.slice(0, limit);
    return { headers: { 'x-pages-hasmore': String(rest.length > limit) }, json: page };
  };
  const handler = (req) => {
    const want = `Basic ${Buffer.from(`${KEY}:x`).toString('base64')}`;
    if (req.headers.authorization !== want) return { status: 401, json: { error: 'Wrong API key or the user does not exist.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Too many requests' } };
    switch (req.path) {
      case '/api/contacts': return list(contacts, req);
      case '/api/invoices': return list(invoices, req);
      case '/api/credits': return list(credits, req);
      case '/api/items': return list(items, req);
      default: return { status: 404, json: { error: 'Not found' } };
    }
  };
  const advance = () => {
    invoices[0] = { ...invoices[0], state: 'paid' };
    invoices.unshift(doc(804, '0004', 'outstanding', 3600, contact(12, 'Nordic Beans AB')));
  };
  return { handler, key: KEY, advance };
};

module.exports = { createQuadernoApi, ORIGIN };
