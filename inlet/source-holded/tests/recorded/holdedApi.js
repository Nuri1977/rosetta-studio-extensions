'use strict';
// Recorded Holded API for the tests, written by hand in the shape of Holded's
// API reference (developers.holded.com); NOT captured from a real account.
// Every name and address in it is made up.
//
// API key in the `key` header. Lists answer a bare JSON array and take page
// (500 records a page). Errors are { status: 0, info }; one 429.

const ORIGIN = 'https://api.holded.com';
const KEY = 'hd_recorded_key';
const DAY = 86400;

const createHoldedApi = () => {
  let calls = 0;
  const T0 = Math.floor(Date.now() / 1000) - 90 * DAY;
  const contacts = Array.from({ length: 620 }, (_, k) => ({ id: `c${1000 + k}`, customId: null, name: `Client ${k} SL`, tradeName: `Client ${k}`, email: `client${k}@example.es`, phone: '', mobile: '', type: k % 5 ? 'client' : 'supplier', isperson: k % 7 === 0, billAddress: { city: 'Madrid', countryCode: 'ES' }, tags: [] }));
  const products = [{ id: 'p1', kind: 'simple', name: 'Consulting hour', desc: '', sku: 'CONS-1', price: 50, tax: 21, total: 60.5, stock: null, tags: [] }];
  const doc = (p, k) => ({ id: `${p}${k}`, docNumber: `${p.toUpperCase()}${String(k).padStart(4, '0')}`, contact: `c${1000 + (k % 620)}`, contactName: `Client ${k % 620} SL`, desc: '', date: T0 + k * 3600, dueDate: T0 + k * 3600 + 30 * DAY, status: k % 9 ? 1 : 0, currency: 'eur', subtotal: 100, tax: 21, total: 121, paymentsPending: k % 9 ? 0 : 121, products: [{ name: 'Consulting hour', units: 2, price: 50, tax: 21 }], tags: [] });
  const invoices = Array.from({ length: 30 }, (_, k) => doc('inv', k));
  const estimates = Array.from({ length: 4 }, (_, k) => doc('est', k));
  const purchases = Array.from({ length: 6 }, (_, k) => doc('pur', k));
  const leads = [{ id: 'l1', funnelId: 'f1', contactId: 'c1000', contactName: 'Client 0 SL', name: 'Website redesign', value: 4000, stageId: 's2', status: 0, createdAt: T0, updatedAt: T0 + DAY }];
  const projects = [{ id: 'pr1', name: 'Website redesign', desc: '', status: 'active', customerId: 'c1000', tags: ['web'] }];
  const page = (rows, q) => { const p = Number(q.get('page') || 1); return { json: rows.slice((p - 1) * 500, p * 500) }; };
  const handler = (req) => {
    if (req.headers.key !== KEY) return { status: 401, json: { status: 0, info: 'Invalid API key' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { status: 0, info: 'Too many requests' } };
    const routes = { '/api/invoicing/v1/contacts': contacts, '/api/invoicing/v1/products': products, '/api/invoicing/v1/documents/invoice': invoices, '/api/invoicing/v1/documents/estimate': estimates, '/api/invoicing/v1/documents/purchase': purchases, '/api/crm/v1/leads': leads, '/api/projects/v1/projects': projects };
    if (routes[req.path]) return page(routes[req.path], req.query);
    return { status: 404, json: { status: 0, info: 'Not found' } };
  };
  return { handler, advance: () => invoices.push(doc('inv', 30)) };
};

module.exports = { createHoldedApi, ORIGIN };
