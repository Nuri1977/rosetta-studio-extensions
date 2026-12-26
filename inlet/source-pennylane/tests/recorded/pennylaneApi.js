'use strict';
// Recorded Pennylane API for the tests, written by hand in the shape of
// Pennylane's company API v2 reference (pennylane.readme.io); NOT captured
// from a real company. Every name and address in it is made up.
//
// Bearer token. Lists answer { has_more, next_cursor, items } and take limit
// (100 at most) and cursor. Amounts are decimal text. Errors are { error };
// one 429.

const ORIGIN = 'https://app.pennylane.com';
const AUTH = 'Bearer pl_recorded_token';
const P = '/api/external/v2';
const HOUR = 3600 * 1000;

const createPennylaneApi = () => {
  let calls = 0;
  const T0 = Date.now() - 60 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString();
  const customers = Array.from({ length: 140 }, (_, k) => ({ id: 500 + k, name: `Client ${k} SAS`, customer_type: k % 4 ? 'company' : 'individual', reference: null, emails: [`compta${k}@example.fr`], phone: null, billing_address: { city: 'Lyon', country_alpha2: 'FR' }, created_at: iso(T0 + k * HOUR), updated_at: iso(T0 + k * HOUR) }));
  const suppliers = [{ id: 900, name: 'Office Supplies SARL', emails: [], postal_address: { city: 'Paris' }, created_at: iso(T0), updated_at: iso(T0) }];
  const products = [{ id: 1, label: 'Audit day', description: '', reference: 'AUD', unit: 'day', price_before_tax: '800.00', vat_rate: 'FR_200', currency: 'EUR', created_at: iso(T0), updated_at: iso(T0) }];
  const inv = (k) => ({ id: 7000 + k, label: `Invoice ${k}`, invoice_number: `F-2026-${String(k).padStart(4, '0')}`, customer: { id: 500 + (k % 140), url: '' }, status: k % 8 ? 'paid' : 'upcoming', paid: Boolean(k % 8), currency: 'EUR', amount: '960.00', currency_amount: '960.00', currency_tax: '160.00', remaining_amount: k % 8 ? '0.0' : '960.00', date: iso(T0 + k * HOUR).slice(0, 10), deadline: iso(T0 + k * HOUR + 30 * 24 * HOUR).slice(0, 10), created_at: iso(T0 + k * HOUR), updated_at: iso(T0 + k * HOUR) });
  const customerInvoices = Array.from({ length: 230 }, (_, k) => inv(k));
  const supplierInvoices = [{ ...inv(0), id: 9100, invoice_number: 'SUP-1', customer: undefined, supplier: { id: 900 } }];
  const list = (rows, q) => {
    const limit = Math.min(Number(q.get('limit') || 20), 100);
    const from = q.get('cursor') ? Number(Buffer.from(q.get('cursor'), 'base64').toString()) : 0;
    const more = from + limit < rows.length;
    return { json: { has_more: more, next_cursor: more ? Buffer.from(String(from + limit)).toString('base64') : null, items: rows.slice(from, from + limit) } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== AUTH) return { status: 401, json: { error: 'Invalid token' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Rate limit exceeded' } };
    if (req.path === `${P}/me`) return { json: { user: { id: 1, email: 'owner@example.fr' }, company: { id: 42, name: 'Exemple SAS' }, scopes: ['customers:readonly'] } };
    const routes = { customers, suppliers, products, customer_invoices: customerInvoices, supplier_invoices: supplierInvoices };
    const m = req.path.match(/^\/api\/external\/v2\/([a-z_]+)$/);
    if (m && routes[m[1]]) return list(routes[m[1]], req.query);
    return { status: 404, json: { error: 'Not found' } };
  };
  return { handler, advance: () => customerInvoices.push(inv(230)) };
};

module.exports = { createPennylaneApi, ORIGIN };
