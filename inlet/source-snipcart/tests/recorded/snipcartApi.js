'use strict';
// Recorded Snipcart REST API for the tests, written by hand in the shape of
// Snipcart's API documentation (docs.snipcart.com/api-reference); NOT captured
// from a real store. Every name and address in it is made up.
//
// Basic sign-in with the secret key as the user name. Lists are
// { totalItems, offset, limit, items }, paged with offset and limit.

const ORIGIN = 'https://app.snipcart.com';
const KEY = 'ST_recorded';
const HOUR = 3600 * 1000;

const createSnipcartApi = () => {
  let calls = 0;
  const T0 = Date.now() - 30 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString();
  const order = (k) => ({ token: `tok-${k}`, invoiceNumber: `SNIP-${1000 + k}`, creationDate: iso(T0 + k * HOUR), modificationDate: iso(T0 + k * HOUR), completionDate: iso(T0 + k * HOUR), status: 'Processed', paymentStatus: 'Paid', paymentMethod: 'CreditCard', email: `buyer${k}@example.com`, currency: 'eur', itemsTotal: 40, subtotal: 40, totalTaxes: 8, shippingFees: 5, finalGrandTotal: 53, billingAddressCountry: 'MK', shippingAddressCountry: 'MK', mode: 'Test', items: [{ id: 'mug', name: 'Mug', price: 20, quantity: 2 }], discounts: [], taxes: [{ taxName: 'VAT', amount: 8 }] });
  const orders = Array.from({ length: 75 }, (_, k) => order(k + 1));
  const customers = Array.from({ length: 3 }, (_, k) => ({ id: `cus-${k}`, email: `buyer${k}@example.com`, mode: 'Test', statistics: { ordersCount: k + 1, ordersAmount: 53 * (k + 1), subscriptionsCount: 0 }, creationDate: iso(T0), status: 'Confirmed', shippingAddressSameAsBilling: true, billingAddressName: `Buyer ${k}`, billingAddressCompanyName: null, billingAddressCity: 'Skopje', billingAddressCountry: 'MK', sessionToken: 'not-read' }));
  const products = [{ id: 'p-1', userDefinedId: 'mug', name: 'Mug', url: 'https://shop.example.com/mug', price: 20, archived: false, mode: 'Test', stock: 7, totalStock: 7, allowOutOfStockPurchases: false, inventoryManagementMethod: 'Single', statistics: { numberOfSales: 150, totalSales: 3000 }, categories: ['kitchen'], variants: [], customFields: [], creationDate: iso(T0), modificationDate: iso(T0) }, { id: 'p-2', userDefinedId: 'old', name: 'Old', url: '/', price: 5, archived: true, statistics: { numberOfSales: 0, totalSales: 0 }, creationDate: iso(T0), modificationDate: iso(T0) }];
  const page = (all, req) => {
    const offset = Number(req.query.get('offset') || 0);
    const limit = Number(req.query.get('limit') || 20);
    return { json: { totalItems: all.length, offset, limit, items: all.slice(offset, offset + limit) } };
  };
  const handler = (req) => {
    const ok = req.headers.authorization === `Basic ${Buffer.from(`${KEY}:`).toString('base64')}`;
    if (!ok) return { status: 401, json: { message: 'Authorization has been denied for this request.' } };
    if (!/application\/json/.test(req.headers.accept || '')) return { status: 406, json: { message: 'Accept application/json' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests' } };
    if (req.path === '/api/orders') return page(orders, req);
    if (req.path === '/api/customers') return page(customers, req);
    if (req.path === '/api/products') return page(req.query.get('archived') === 'true' ? products : products.filter((p) => !p.archived), req);
    return { status: 404, json: { message: 'Not found' } };
  };
  const advance = () => { orders[0] = { ...orders[0], status: 'Shipped', modificationDate: iso(Date.now()) }; orders.push(order(76)); };
  return { handler, key: KEY, advance };
};

module.exports = { createSnipcartApi, ORIGIN };
