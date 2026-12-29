'use strict';
// Recorded Shopware 6 Admin API answers for the tests, written by hand in the
// shape of Shopware's Admin API documentation (shopware.stoplight.io and
// developer.shopware.com); NOT captured from a real shop. Every name in it is
// made up.
//
// An integration's keys get a token from POST /api/oauth/token
// (client_credentials, form body). Lists answer { total, data, aggregations }
// and page with page and limit; POST /api/search/<entity> takes the same with
// a filter (range on updatedAt or createdAt, kept here) and associations.
// updatedAt is null until a record is first changed. Errors are
// { errors: [{ status, title, detail }] }; one 429 on the way.

const ORIGIN = 'https://shop.example.com';
const ID = 'SWIARECORDED';
const SECRET = 'shopware_recorded_secret';
const T0 = Date.UTC(2026, 0, 1);
const H = 3600000;
const iso = (t) => new Date(t).toISOString().replace('Z', '+00:00');
const hex = (p, k) => `${p}${String(k).padStart(31 - p.length + 1, '0')}`.slice(0, 32);

const createShopwareApi = () => {
  let calls = 0;
  let tokens = 0;
  const products = [];
  for (let k = 1; k <= 230; k += 1) products.push({ id: hex('a', k), parentId: null, productNumber: `SW${10000 + k}`, name: null, translated: { name: `Mug ${k}` }, active: k % 10 !== 0, stock: k, availableStock: k, price: [{ currencyId: hex('c', 1), gross: 12.5, net: 10.5, linked: true }], manufacturerId: hex('m', 1), taxId: hex('t', 1), ean: null, isCloseout: false, markAsTopseller: false, sales: k, ratingAverage: null, releaseDate: null, createdAt: iso(T0 - (300 - k) * H), updatedAt: k % 3 ? null : iso(T0 - (300 - k) * H + 1000) });
  const orders = [];
  for (let k = 1; k <= 140; k += 1) orders.push({ id: hex('b', k), orderNumber: String(10000 + k), orderDateTime: iso(T0 - (200 - k) * H), stateMachineState: { technicalName: k % 4 ? 'completed' : 'open' }, amountTotal: 25, amountNet: 21.01, positionPrice: 20, shippingTotal: 5, taxStatus: 'gross', currencyId: hex('c', 1), currencyFactor: 1, salesChannelId: hex('s', 1), orderCustomer: { customerId: hex('d', 1 + (k % 45)), email: `kunde${k}@co.example`, firstName: 'Ana' }, customerComment: null, createdAt: iso(T0 - (200 - k) * H), updatedAt: null });
  const customers = [];
  for (let k = 1; k <= 45; k += 1) customers.push({ id: hex('d', k), customerNumber: String(20000 + k), email: `kunde${k}@co.example`, firstName: 'Ana', lastName: `Müller ${k}`, company: null, active: true, guest: k % 9 === 0, groupId: hex('g', 1), salesChannelId: hex('s', 1), orderCount: 3, orderTotalAmount: 75, lastOrderDate: iso(T0 - k * H), firstLogin: iso(T0 - 1000 * H), lastLogin: iso(T0 - k * H), createdAt: iso(T0 - (500 - k) * H), updatedAt: iso(T0 - (100 - k) * H) });
  const categories = [];
  for (let k = 1; k <= 9; k += 1) categories.push({ id: hex('e', k), parentId: k > 1 ? hex('e', 1) : null, name: null, translated: { name: k === 1 ? 'Home' : `Category ${k}` }, active: true, visible: true, level: k > 1 ? 2 : 1, path: k > 1 ? `|${hex('e', 1)}|` : null, type: 'page', childCount: k === 1 ? 8 : 0, createdAt: iso(T0 - 2000 * H), updatedAt: null });
  const rows = { product: products, order: orders, customer: customers };
  const page = (list, limit, n) => ({ json: { total: 0, data: list.slice((n - 1) * limit, n * limit), aggregations: [] } });
  const handler = (req) => {
    if (req.path === '/api/oauth/token') {
      const f = req.body || {};
      if (f.grant_type !== 'client_credentials' || f.client_id !== ID || f.client_secret !== SECRET) return { status: 401, json: { errors: [{ status: '401', title: 'Unauthorized', detail: 'The client credentials are invalid' }] } };
      tokens += 1;
      return { json: { token_type: 'Bearer', expires_in: 600, access_token: `sw-token-${tokens}` } };
    }
    if (!/^Bearer sw-token-\d+$/.test(req.headers.authorization || '')) return { status: 401, json: { errors: [{ status: '401', title: 'Unauthorized', detail: 'Access token missing' }] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: [{ status: '429', title: 'Too Many Requests', detail: 'Slow down' }] } };
    if (req.path === '/api/_info/version') return { json: { version: '6.6.9.0' } };
    if (req.path === '/api/category') return page(categories, Number(req.query.get('limit') || 25), Number(req.query.get('page') || 1));
    const m = req.path.match(/^\/api\/search\/(product|order|customer)$/);
    if (m && req.method === 'POST') {
      const body = req.body || {};
      const q = (body.filter || [])[0];
      const gte = q && q.queries ? Date.parse(q.queries[0].parameters.gte) : 0;
      if (q && Number.isNaN(gte)) return { status: 400, json: { errors: [{ status: '400', title: 'Bad Request', detail: 'Bad range' }] } };
      const kept = rows[m[1]].filter((r) => Date.parse(r.updatedAt || '') >= gte || Date.parse(r.createdAt) >= gte).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
      if (m[1] === 'order' && !(body.associations && body.associations.orderCustomer)) return page(kept.map((r) => ({ ...r, orderCustomer: undefined, stateMachineState: undefined })), body.limit, body.page);
      return page(kept, Number(body.limit || 25), Number(body.page || 1));
    }
    return { status: 404, json: { errors: [{ status: '404', title: 'Not Found', detail: 'No route' }] } };
  };
  const advance = () => {
    orders[0].stateMachineState = { technicalName: 'cancelled' };
    orders[0].updatedAt = iso(T0 + H);
    orders.push({ ...orders[1], id: hex('b', 999), orderNumber: '10999', createdAt: iso(T0 + 2 * H), orderDateTime: iso(T0 + 2 * H) });
    products[1].stock = 0;
  };
  return { id: ID, secret: SECRET, handler, advance };
};

module.exports = { createShopwareApi, ORIGIN };
