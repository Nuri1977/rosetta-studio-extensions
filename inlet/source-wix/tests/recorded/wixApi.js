'use strict';
// Recorded Wix REST APIs for the tests, written by hand in the shape of the Wix
// REST API reference (Contacts v4, Wix Stores catalog v1, eCommerce orders v1);
// NOT captured from Wix. Every name and address in it is made up.
//
// Authorization: <API key>, plus a wix-site-id header. Contacts page with
// paging.limit/paging.offset in the query; products and collections are POST
// queries with { query: { paging } }; orders are a POST search with cursor
// paging, a filter and a sort. Money amounts are text. Errors are
// { message, details: { applicationError: { description, code } } }; one 429.

const ORIGIN = 'https://www.wixapis.com';
const KEY = 'IST.recorded-wix-key';
const SITE = '3f8b1c2d-4e5f-4a6b-9c8d-7e6f5a4b3c2d';
const DAY = 24 * 3600 * 1000;

const createWixApi = () => {
  let calls = 0;
  const T0 = Date.now() - 50 * DAY;
  const iso = (t) => new Date(t).toISOString();
  const contact = (k) => ({ id: `c-${k}`, revision: 1, source: { sourceType: k % 2 ? 'WIX_SITE_MEMBERS' : 'ECOM' }, createdDate: iso(T0 + k * 60000), updatedDate: iso(T0 + k * 60000), lastActivity: { activityDate: iso(T0 + k * 60000), activityType: 'CONTACT_CREATED' }, primaryInfo: { email: `c${k}@example.com`, phone: null }, info: { name: { first: `First${k}`, last: 'Doe' }, company: k === 1 ? 'Acme' : undefined, labelKeys: { items: k === 1 ? ['custom.vip'] : [] } } });
  const contacts = Array.from({ length: 1005 }, (_, k) => contact(k + 1));
  const product = (k) => ({ id: `prod-${k}`, name: `Mug ${k}`, slug: `mug-${k}`, visible: true, productType: 'physical', description: '', sku: `MUG-${k}`, price: { currency: 'EUR', price: 12.5 + k, discountedPrice: 12.5 + k, formatted: { price: '€12.50' } }, stock: { trackInventory: true, quantity: 10 * k, inStock: true, inventoryStatus: 'IN_STOCK' }, collectionIds: ['00000000-000000-000000-000000000001'], lastUpdated: iso(T0), createdDate: iso(T0), brand: null });
  const products = Array.from({ length: 120 }, (_, k) => product(k + 1));
  const collections = [{ id: '00000000-000000-000000-000000000001', name: 'All Products', slug: 'all-products', visible: true, numberOfProducts: 120, description: null, media: {} }];
  const order = (k) => ({ id: `ord-${k}`, number: String(10000 + k), createdDate: iso(T0 + k * 3 * 3600000), updatedDate: iso(T0 + k * 3 * 3600000), buyerInfo: { contactId: `c-${k}`, email: `c${k}@example.com` }, paymentStatus: 'PAID', fulfillmentStatus: 'NOT_FULFILLED', status: 'APPROVED', currency: 'EUR', priceSummary: { subtotal: { amount: '25.00', formattedAmount: '€25.00' }, shipping: { amount: '5.00' }, tax: { amount: '0.00' }, discount: { amount: '0.00' }, total: { amount: '30.00' } }, lineItems: [{ id: 'li-1', productName: { original: 'Mug 1' }, quantity: 2, price: { amount: '12.50' } }] });
  const orders = Array.from({ length: 250 }, (_, k) => order(k + 1));
  const err = (status, description) => ({ status, json: { message: description, details: { applicationError: { description, code: 'ERR', data: {} } } } });
  const handler = (req) => {
    if (req.headers.authorization !== KEY) return err(401, 'Unauthorized: invalid API key');
    if (req.headers['wix-site-id'] !== SITE) return err(403, 'Site not found or no access');
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too Many Requests' } };
    if (req.path === '/site-properties/v4/properties') return { json: { properties: { siteDisplayName: 'Acme Mugs', language: 'en' } } };
    if (req.path === '/contacts/v4/contacts' && req.method === 'GET') {
      const lim = Number(req.query.get('paging.limit') || 50); const off = Number(req.query.get('paging.offset') || 0);
      const part = contacts.slice(off, off + lim);
      return { json: { contacts: part, pagingMetadata: { count: part.length, offset: off, total: contacts.length, tooManyToCount: false } } };
    }
    const q = req.method === 'POST' && req.body && req.body.query;
    if (req.path === '/stores/v1/products/query' && q) { const { limit, offset } = q.paging; return { json: { products: products.slice(offset, offset + limit), metadata: { items: limit, offset }, totalResults: products.length } }; }
    if (req.path === '/stores/v1/collections/query' && q) { const { limit, offset } = q.paging; return { json: { collections: collections.slice(offset, offset + limit), metadata: { items: limit, offset }, totalResults: collections.length } }; }
    if (req.path === '/ecom/v1/orders/search' && req.method === 'POST') {
      const s = req.body.search; const off = s.cursorPaging.cursor ? Number(Buffer.from(s.cursorPaging.cursor, 'base64').toString()) : 0;
      if (s.sort[0].fieldName !== 'updatedDate' || s.sort[0].order !== 'ASC') return err(400, 'unexpected sort');
      const from = Date.parse(s.filter.updatedDate.$gte);
      const all = orders.filter((o) => Date.parse(o.updatedDate) >= from).sort((a, b) => a.updatedDate.localeCompare(b.updatedDate));
      const part = all.slice(off, off + s.cursorPaging.limit); const hasNext = off + part.length < all.length;
      return { json: { orders: part, metadata: { count: part.length, cursors: { next: hasNext ? Buffer.from(String(off + part.length)).toString('base64') : null }, hasNext } } };
    }
    return err(404, 'Not Found');
  };
  const advance = () => {
    orders.push({ ...order(251), createdDate: iso(Date.now() - 120000), updatedDate: iso(Date.now() - 120000) });
    orders[9] = { ...orders[9], fulfillmentStatus: 'FULFILLED', updatedDate: iso(Date.now() - 60000) };
    products[0] = { ...products[0], stock: { ...products[0].stock, quantity: 0, inStock: false, inventoryStatus: 'OUT_OF_STOCK' } };
  };
  return { handler, key: KEY, site: SITE, advance };
};

module.exports = { createWixApi, ORIGIN };
