'use strict';
// Recorded Rebilly API for the tests, written by hand in the shape of
// Rebilly's API documentation (rebilly.com/docs/dev-docs/api); NOT captured
// from a real account. Every name and amount in it is made up.
//
// The secret key goes in the REB-APIKEY header, on
// api.rebilly.com/organizations/<organization ID>. Lists answer a plain array
// with Pagination-Total, -Limit and -Offset headers, and take limit (at most
// 1000), offset, sort and filter (here updatedTime:<from>..<to>).

const ORIGIN = 'https://api.rebilly.com';
const ORG = 'acme-org-recorded';
const KEY = 'sk_live_rebilly_recorded';
const iso = (t) => new Date(t).toISOString().replace('.000Z', 'Z');
const T0 = Date.UTC(2026, 0, 1);

const createRebillyApi = () => {
  let calls = 0;
  const customers = [];
  const addCustomer = (k) => customers.push({ id: `cus_${k}`, email: `buyer${k}@example.com`, firstName: `Buyer${k}`, lastName: 'Lee', websiteId: 'acme-site', revision: 1, lifetimeRevenue: { currency: 'USD', amount: k * 10, amountUsd: k * 10 }, primaryAddress: { country: 'US' }, createdTime: iso(T0 + k * 3600000), updatedTime: iso(T0 + k * 3600000) });
  for (let k = 0; k < 230; k += 1) addCustomer(k);
  const transactions = Array.from({ length: 120 }, (_, k) => ({ id: `txn_${k}`, customerId: `cus_${k % 230}`, websiteId: 'acme-site', type: k % 10 ? 'sale' : 'refund', status: 'completed', result: k % 8 ? 'approved' : 'declined', amount: 19.99, currency: 'USD', gatewayAccountId: 'gw_1', gatewayName: 'TestProcessor', invoiceIds: [`inv_${k}`], parentTransactionId: null, isProcessedOutside: false, processedTime: iso(T0 + 40 * 86400000 + k * 3600000), createdTime: iso(T0 + 40 * 86400000 + k * 3600000), updatedTime: iso(T0 + 40 * 86400000 + k * 3600000) }));
  const invoices = Array.from({ length: 60 }, (_, k) => ({ id: `inv_${k}`, invoiceNumber: 1000 + k, customerId: `cus_${k}`, websiteId: 'acme-site', subscriptionId: `sub_${k % 7}`, status: k % 5 ? 'paid' : 'past-due', currency: 'USD', amount: 19.99, amountDue: k % 5 ? 0 : 19.99, subtotalAmount: 19.99, discountAmount: 0, taxAmount: 0, shippingAmount: 0, issuedTime: iso(T0 + k * 86400000), dueTime: iso(T0 + (k + 7) * 86400000), paidTime: k % 5 ? iso(T0 + k * 86400000) : null, voidedTime: null, createdTime: iso(T0 + k * 86400000), updatedTime: iso(T0 + k * 86400000) }));
  const products = [{ id: 'prod_basic', name: 'Basic', description: 'Basic plan', unitLabel: 'seat', requiresShipping: false, taxCategoryId: '00000', createdTime: iso(T0), updatedTime: iso(T0) }];
  const plans = [{ id: 'plan_monthly', name: 'Monthly', productId: 'prod_basic', currency: 'USD', isActive: true, pricing: { formula: 'fixed-fee', price: 19.99 }, recurringInterval: { unit: 'month', length: 1 }, trial: null, createdTime: iso(T0), updatedTime: iso(T0) }];
  const handler = (req) => {
    if (req.headers['reb-apikey'] !== KEY) return { status: 401, json: { status: 401, title: 'Unauthorized', detail: 'Invalid API key' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { status: 429, title: 'Too Many Requests' } };
    const base = `/organizations/${ORG}/`;
    if (!req.path.startsWith(base)) return { status: 404, json: { status: 404, title: 'Not Found', detail: 'Organization not found' } };
    let all = { customers, transactions, invoices, products, plans }[req.path.slice(base.length)];
    if (!all) return { status: 404, json: { status: 404, title: 'Not Found' } };
    const m = /^updatedTime:(.+?Z)\.\.(.+)$/.exec(req.query.get('filter') || '');
    if (m) { const from = Date.parse(m[1]); const to = Date.parse(m[2]); all = all.filter((r) => Date.parse(r.updatedTime) >= from && Date.parse(r.updatedTime) < to); }
    if (req.query.get('sort') === 'updatedTime') all = [...all].sort((a, b) => a.updatedTime.localeCompare(b.updatedTime));
    const limit = Math.min(Number(req.query.get('limit') || 100), 1000);
    const offset = Number(req.query.get('offset') || 0);
    return { headers: { 'pagination-total': String(all.length), 'pagination-limit': String(limit), 'pagination-offset': String(offset) }, json: all.slice(offset, offset + limit) };
  };
  return { org: ORG, key: KEY, handler, advance: () => { addCustomer(230); customers[11].email = 'buyer11@new.example'; customers[11].updatedTime = iso(T0 + 300 * 3600000); } };
};

module.exports = { createRebillyApi, ORIGIN };
